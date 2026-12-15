# テストが開くページと、スクリーンショットなどの置き場所（どの PC でも同じに動くように）
#   ふだんは thermo/thermo-dynamics.html（公開用）を開く。
#   別のページを開くときは、環境変数 TD_URL にアドレスを入れる
#   （例：PowerShell で  $env:TD_URL='https://physics-chiba.github.io/physics-site/mechanics/thermo-dynamics.html'）。
#   スクリーンショットは thermo/Claude outputs/td-test/ に出る（GitHub には上がらない）。
import os, pathlib
HERE = pathlib.Path(__file__).resolve().parent          # thermo/_src/thermo-dynamics/test
THERMO = HERE.parent.parent.parent                        # thermo/
URL = os.environ.get('TD_URL') or (THERMO / 'thermo-dynamics.html').as_uri()
OUT = str(THERMO / 'Claude outputs' / 'td-test') + os.sep
os.makedirs(OUT, exist_ok=True)
