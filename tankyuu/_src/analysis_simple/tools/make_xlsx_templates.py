# -*- coding: utf-8 -*-
"""
「より勉強したい人に向けて」で配る Excel のひな形（3 つの分析ぶん）を作る。
使い方：このフォルダで  python3 make_xlsx_templates.py   → ../parts/xlsx_tpl.json
・「データ」シート（sheet1.xml）は、ページが表のデータから作り直して入れかえる（ここでは空）。
・「分析」シートは関数とグラフ。データの範囲は データ!A2:A1001・B2:B1001（1000 行まで）。
・グラフの題・軸の名前の __XNAME__ などは、ページが列の名前に置きかえる。ヒストグラムの範囲の $80 は、階級の数に合わせて置きかえる。
openpyxl 3.1 で作成（2026-12-21）。Excel 2010 以降の関数（STDEV.P など）は、ファイルの中では _xlfn. をつけて書く決まり。
"""
import base64, io, json, os
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.chart import BarChart, ScatterChart, Reference, Series
from openpyxl.chart.trendline import Trendline
from openpyxl.chart.marker import Marker
from openpyxl.workbook.properties import CalcProperties

RA, RB = "データ!$A$2:$A$1001", "データ!$B$2:$B$1001"
BOLD, H1 = Font(bold=True), Font(bold=True, size=14)
HEAD = PatternFill("solid", fgColor="F1EDE4")
NOTE = Font(color="6A7380", size=10)


def base(title, lead):
    wb = Workbook()
    d = wb.active; d.title = "データ"
    d["A1"] = "A"; d["A1"].font = BOLD          # 太字の書式を styles.xml に入れておく（ページが使う）
    s = wb.create_sheet("分析")
    s["A1"] = title; s["A1"].font = H1
    s["A2"] = lead; s["A2"].font = NOTE
    s.column_dimensions["A"].width = 26
    for c in "BC": s.column_dimensions[c].width = 16
    s.column_dimensions["D"].width = 46
    wb.calculation = CalcProperties(fullCalcOnLoad=True)
    wb.active = 1
    return wb, s


def head_row(s, r, labels):
    for i, v in enumerate(labels):
        c = s.cell(row=r, column=i + 1, value=v); c.font = BOLD; c.fill = HEAD


def q_formula(rng, small):
    k = f"INT(COUNT({rng})/2)"
    f = "SMALL" if small else "LARGE"
    return f"=IFERROR(({f}({rng},ROUNDUP({k}/2,0))+{f}({rng},INT({k}/2)+1))/2,\"\")"


def stat_rows(s, r0, rows):
    for i, (lab, fn, note) in enumerate(rows):
        r = r0 + i
        s.cell(row=r, column=1, value=lab)
        s.cell(row=r, column=2, value=fn(RA)); s.cell(row=r, column=3, value=fn(RB))
        c = s.cell(row=r, column=4, value=note); c.font = NOTE; c.data_type = "s"   # "=" で始まっても式にしない（関数の説明の文字）
        for c in (2, 3): s.cell(row=r, column=c).number_format = "0.###"


def mode1():
    wb, s = base("① 1 つの量の分布（ヒストグラムと代表値）", "「データ」シートの A 列・B 列の数を書きかえると、この表とグラフも変わります。D 列は使っている関数です。")
    head_row(s, 4, ["", "=データ!A1", "=データ!B1", "使っている関数（範囲＝データの列）"])
    stat_rows(s, 5, [
        ("データの個数", lambda r: f"=COUNT({r})", "=COUNT(範囲)"),
        ("平均値", lambda r: f"=IFERROR(AVERAGE({r}),\"\")", "=AVERAGE(範囲)"),
        ("中央値", lambda r: f"=IFERROR(MEDIAN({r}),\"\")", "=MEDIAN(範囲)"),
        ("最頻値", lambda r: f"=IFERROR(_xlfn.MODE.SNGL({r}),\"なし\")", "=MODE.SNGL(範囲)　いちばん多い値が 2 つ以上あるときは最初の 1 つ"),
        ("標準偏差（n で割る）", lambda r: f"=IFERROR(_xlfn.STDEV.P({r}),\"\")", "=STDEV.P(範囲)　数学Ⅰと同じ"),
        ("分散（n で割る）", lambda r: f"=IFERROR(_xlfn.VAR.P({r}),\"\")", "=VAR.P(範囲)"),
        ("最小値", lambda r: f"=IFERROR(MIN({r}),\"\")", "=MIN(範囲)"),
        ("最大値", lambda r: f"=IFERROR(MAX({r}),\"\")", "=MAX(範囲)"),
        ("範囲（最大値−最小値）", lambda r: f"=IFERROR(MAX({r})-MIN({r}),\"\")", "=MAX(範囲)-MIN(範囲)"),
        ("第1四分位数（数学Ⅰ）", lambda r: q_formula(r, True), "小さい方の半分の中央値（SMALL で求める）"),
        ("第3四分位数（数学Ⅰ）", lambda r: q_formula(r, False), "大きい方の半分の中央値（LARGE で求める）"),
        ("四分位範囲", lambda r: None, "第3四分位数−第1四分位数"),
    ])
    s["B16"] = "=IFERROR(B15-B14,\"\")"; s["C16"] = "=IFERROR(C15-C14,\"\")"
    s.column_dimensions["E"].width = 16
    # 度数分布表：A 列は 20〜80 行、B 列は 84〜144 行（階級は 61 個まで）。階級は「データ」シートの E2〜E4（A 列）・F2〜F4（B 列）
    for k, (top, rng, pc) in enumerate(((18, RA, "E"), (82, RB, "F"))):
        s[f"A{top}"] = "度数分布表（%s）" % ("A 列" if k == 0 else "B 列"); s[f"A{top}"].font = BOLD
        s[f"B{top}"] = "階級幅・最初の階級の左はし・階級の数は、「データ」シートの %s2・%s3・%s4 で変えられます。" % (pc, pc, pc); s[f"B{top}"].font = NOTE
        head_row(s, top + 1, ["階級", "以上", "未満", "=データ!%s1" % ("A" if k == 0 else "B")])
        W, S0, NB = f"データ!${pc}$2", f"データ!${pc}$3", f"データ!${pc}$4"
        for i in range(61):
            r = top + 2 + i
            s[f"A{r}"] = f"=IF({i + 1}<={NB},B{r}&\"〜\"&C{r},\"\")"
            s[f"B{r}"] = f"=IF({i + 1}<={NB},{S0}+{i}*{W},\"\")"
            s[f"C{r}"] = f"=IF({i + 1}<={NB},B{r}+{W},\"\")"
            s[f"D{r}"] = f"=IF({i + 1}<={NB},COUNTIFS({rng},\">=\"&B{r},{rng},\"<\"&C{r}),\"\")"
    for k, (top, anchor) in enumerate(((18, "G4"), (82, "G24"))):
        ch = BarChart(); ch.type = "col"; ch.gapWidth = 0; ch.grouping = "clustered"
        ch.title = "__HTITLE%d__" % k; ch.y_axis.title = "度数"; ch.x_axis.title = "__HNAME%d__" % k
        ch.add_data(Reference(s, min_col=4, min_row=top + 1, max_row=top + 62), titles_from_data=True)
        ch.set_categories(Reference(s, min_col=1, min_row=top + 2, max_row=top + 62))
        ch.legend = None; ch.width = 18; ch.height = 9
        ch.series[0].graphicalProperties.solidFill = "9DBFE6" if k == 0 else "F0A9A3"
        ch.series[0].graphicalProperties.line.solidFill = "1663B5" if k == 0 else "D1352B"
        ch.x_axis.delete = False; ch.y_axis.delete = False
        s.add_chart(ch, anchor)
    return wb


def mode2():
    wb, s = base("② 2 つの量の比較（箱ひげ図と t 検定）", "A 列と B 列を、別々の 2 つのグループとしてくらべます。数を書きかえると、この表とグラフも変わります。")
    head_row(s, 4, ["", "=データ!A1", "=データ!B1", "使っている関数（範囲＝データの列）"])
    stat_rows(s, 5, [
        ("データの個数", lambda r: f"=COUNT({r})", "=COUNT(範囲)"),
        ("平均値", lambda r: f"=IFERROR(AVERAGE({r}),\"\")", "=AVERAGE(範囲)"),
        ("中央値", lambda r: f"=IFERROR(MEDIAN({r}),\"\")", "=MEDIAN(範囲)"),
        ("標準偏差（n で割る）", lambda r: f"=IFERROR(_xlfn.STDEV.P({r}),\"\")", "=STDEV.P(範囲)　数学Ⅰと同じ"),
        ("不偏分散（n−1 で割る）", lambda r: f"=IFERROR(_xlfn.VAR.S({r}),\"\")", "=VAR.S(範囲)　t 検定で使う"),
        ("最小値", lambda r: f"=IFERROR(MIN({r}),\"\")", "=MIN(範囲)"),
        ("第1四分位数（数学Ⅰ）", lambda r: q_formula(r, True), "小さい方の半分の中央値"),
        ("第3四分位数（数学Ⅰ）", lambda r: q_formula(r, False), "大きい方の半分の中央値"),
        ("最大値", lambda r: f"=IFERROR(MAX({r}),\"\")", "=MAX(範囲)"),
    ])
    s["A15"] = "Welch の t 検定"; s["A15"].font = BOLD
    rows = [
        ("平均の差（A−B）", "=IFERROR(B6-C6,\"\")", "平均値の差"),
        ("t の値", "=IFERROR((B6-C6)/SQRT(B9/B5+C9/C5),\"\")", "(平均の差) ÷ √(不偏分散A/個数A + 不偏分散B/個数B)"),
        ("自由度", "=IFERROR((B9/B5+C9/C5)^2/((B9/B5)^2/(B5-1)+(C9/C5)^2/(C5-1)),\"\")", "Welch の式（整数にならないことが多い）"),
        ("p 値", f"=IFERROR(_xlfn.T.TEST({RA},{RB},2,3),\"\")", "=T.TEST(範囲A,範囲B,2,3)　2 は両側、3 は Welch（分散が等しいと考えない）"),
        ("判定", "=IF(B19=\"\",\"\",IF(B19<0.05,\"平均には差がある（p < 0.05）\",\"差があるとは言えない（p ≧ 0.05）\"))", "p 値が 0.05 より小さいかどうか"),
    ]
    for i, (lab, f, note) in enumerate(rows):
        r = 16 + i; s[f"A{r}"] = lab; s[f"B{r}"] = f; s[f"D{r}"] = note; s[f"D{r}"].font = NOTE; s[f"D{r}"].data_type = "s"; s[f"B{r}"].number_format = "0.####"
    s["A23"] = "箱ひげ図は、「データ」シートの A 列・B 列を選んで「挿入」→「グラフ」→「箱ひげ図」でかけます（Excel 2016 以降）。右のグラフは 1 つ 1 つの値の点と平均値です。"
    s["A23"].font = NOTE
    # グラフ用の列（T〜W。点の横の位置 1・2 と、平均値の点）
    s["T1"] = "グラフ用"; s["T1"].font = NOTE
    for i in range(1000):
        s.cell(row=2 + i, column=20, value=1).font = NOTE; s.cell(row=2 + i, column=21, value=2).font = NOTE
    s["V2"] = 1; s["V3"] = 2; s["W2"] = "=IFERROR(B6,NA())"; s["W3"] = "=IFERROR(C6,NA())"
    ch = ScatterChart(); ch.style = 13; ch.title = "1 つ 1 つの値と平均値（×）"
    ch.x_axis.title = "グループ（1 = __ANAME__、2 = __BNAME__）"; ch.y_axis.title = "値"
    ch.x_axis.scaling.min = 0; ch.x_axis.scaling.max = 3; ch.x_axis.majorUnit = 1
    ch.y_axis.scaling.min = -12345; ch.y_axis.scaling.max = 12345      # ページがデータに合わせて置きかえる
    d = wb["データ"]
    for k, (xc, yref, color) in enumerate(((20, RA, "1663B5"), (21, RB, "D1352B"))):
        xs = Reference(s, min_col=xc, min_row=2, max_row=1001)
        sr = Series(Reference(d, min_col=k + 1, min_row=2, max_row=1001), xs, title_from_data=False, title="__%sNAME__" % ("A" if k == 0 else "B"))
        sr.marker = Marker(symbol="circle", size=7); sr.marker.graphicalProperties.solidFill = color; sr.marker.graphicalProperties.line.solidFill = color
        sr.graphicalProperties.line.noFill = True
        ch.series.append(sr)
    sm = Series(Reference(s, min_col=23, min_row=2, max_row=3), Reference(s, min_col=22, min_row=2, max_row=3), title="平均値")
    sm.marker = Marker(symbol="x", size=14); sm.marker.graphicalProperties.line.solidFill = "14171C"; sm.graphicalProperties.line.noFill = True
    ch.series.append(sm)
    ch.x_axis.delete = False; ch.y_axis.delete = False; ch.width = 16; ch.height = 10
    s.add_chart(ch, "F4")
    return wb


def mode3():
    wb, s = base("③ 2 つの量の関係の分析（散布図と相関係数）", "同じ行の A と B を 1 つの点にします（A = 横軸、B = 縦軸）。数を書きかえると、この表とグラフも変わります。")
    head_row(s, 4, ["", "値", "", "使っている関数"])
    rows = [
        ("組の数", f"=COUNT({RA})", "=COUNT(範囲A)"),
        ("相関係数 r", f"=IFERROR(CORREL({RA},{RB}),\"\")", "=CORREL(範囲A,範囲B)"),
        ("相関の強さ（めやす）", "=IF(B6=\"\",\"\",IF(ABS(B6)<0.2,\"ほとんど相関がない\",IF(ABS(B6)<0.4,\"弱い\",IF(ABS(B6)<0.7,\"中程度の\",\"強い\"))&IF(B6>0,\"正の相関\",\"負の相関\")))", "0.2・0.4・0.7 を境にする（このツールのめやす）"),
        ("回帰直線の傾き a", f"=IFERROR(SLOPE({RB},{RA}),\"\")", "=SLOPE(範囲B,範囲A)　y = a x + b の a"),
        ("回帰直線の切片 b", f"=IFERROR(INTERCEPT({RB},{RA}),\"\")", "=INTERCEPT(範囲B,範囲A)"),
        ("決定係数 r²", f"=IFERROR(RSQ({RB},{RA}),\"\")", "=RSQ(範囲B,範囲A)　r を 2 乗した値"),
    ]
    for i, (lab, f, note) in enumerate(rows):
        r = 5 + i; s[f"A{r}"] = lab; s[f"B{r}"] = f; s[f"D{r}"] = note; s[f"D{r}"].font = NOTE; s[f"D{r}"].data_type = "s"; s[f"B{r}"].number_format = "0.####"
    s["A7"].value = "相関の強さ（めやす）"
    s["B7"] = rows[2][1]
    s["A12"] = "相関があっても、一方がもう一方の原因だとは限りません。"; s["A12"].font = NOTE
    d = wb["データ"]
    ch = ScatterChart(); ch.style = 13; ch.title = "__ANAME__ と __BNAME__ の散布図"
    ch.x_axis.title = "__ANAME__"; ch.y_axis.title = "__BNAME__"
    ch.x_axis.scaling.min = -23456; ch.x_axis.scaling.max = 23456      # ページがデータに合わせて置きかえる
    ch.y_axis.scaling.min = -12345; ch.y_axis.scaling.max = 12345
    sr = Series(Reference(d, min_col=2, min_row=2, max_row=1001), Reference(d, min_col=1, min_row=2, max_row=1001), title="データ")
    sr.marker = Marker(symbol="circle", size=7); sr.marker.graphicalProperties.solidFill = "1663B5"; sr.marker.graphicalProperties.line.solidFill = "FFFFFF"
    sr.graphicalProperties.line.noFill = True
    sr.trendline = Trendline(trendlineType="linear", dispEq=True, dispRSqr=False)
    ch.series.append(sr); ch.legend = None
    ch.x_axis.delete = False; ch.y_axis.delete = False; ch.width = 16; ch.height = 11
    s.add_chart(ch, "F4")
    return wb


def fix_cat(data):
    """ヒストグラムの横軸（階級の文字）を、数ではなく文字の参照（strRef）にする"""
    import re, zipfile
    zin = zipfile.ZipFile(io.BytesIO(data)); bio = io.BytesIO(); zout = zipfile.ZipFile(bio, "w", zipfile.ZIP_DEFLATED)
    for it in zin.infolist():
        b = zin.read(it.filename)
        if it.filename.startswith("xl/charts/chart"):
            b = re.sub(r"<cat><numRef>(.*?)</numRef></cat>", r"<cat><strRef>\1</strRef></cat>", b.decode()).encode()
        zout.writestr(it, b)
    zout.close(); return bio.getvalue()


out = {}
for k, fn in (("1", mode1), ("2", mode2), ("3", mode3)):
    bio = io.BytesIO(); fn().save(bio); out[k] = base64.b64encode(fix_cat(bio.getvalue())).decode()
here = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(here, "..", "parts", "xlsx_tpl.json")
json.dump(out, open(p, "w"), separators=(",", ":"))
print("OK", p, {k: len(v) for k, v in out.items()})
