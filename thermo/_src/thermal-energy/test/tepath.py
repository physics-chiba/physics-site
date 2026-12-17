# テストが開くページと、スクリーンショットなどの置き場所（どの PC でも同じに動くように）
#   ふだんは thermo/thermal-energy.html（公開用）を開く。
#   別のページを開くときは、環境変数 TE_URL にアドレスを入れる
#   （例：PowerShell で  $env:TE_URL='https://physics-chiba.github.io/physics-site/mechanics/thermal-energy.html'）。
#   スクリーンショットは thermo/Claude outputs/te-test/ に出る（GitHub には上がらない）。
import os, pathlib
HERE = pathlib.Path(__file__).resolve().parent          # thermo/_src/thermal-energy/test
THERMO = HERE.parent.parent.parent                        # thermo/
URL = os.environ.get('TE_URL') or (THERMO / 'thermal-energy.html').as_uri()
OUT = str(THERMO / 'Claude outputs' / 'te-test') + os.sep
os.makedirs(OUT, exist_ok=True)
