import sys
out = sys.argv[1]
CSS = """
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:%(w)spx;height:%(h)spx;overflow:hidden;background:#0B0D10;font-family:-apple-system,'SF Pro Display','Helvetica Neue',Arial,sans-serif;color:#F4F6F8}
.bg{position:absolute;inset:0;background:radial-gradient(circle at 50%% 105%%,rgba(255,90,54,.30),transparent 58%%),radial-gradient(circle at 85%% -5%%,rgba(255,90,54,.10),transparent 40%%),linear-gradient(#0B0D10,#0F1318)}
em{font-style:normal;color:#FF5A36}
.head{position:absolute;left:0;right:0;top:70px;text-align:center;padding:0 60px}
h1{font-size:90px;line-height:1.03;font-weight:800;letter-spacing:-2.5px}
.head p{margin-top:20px;font-size:32px;line-height:1.3;color:#A3ABB7;font-weight:500}
.phone{position:absolute;left:50%%;transform:translateX(-50%%);top:405px;width:750px;height:1495px;border-radius:72px;background:#171B22;padding:14px;box-shadow:0 0 0 2px #2E3641,0 50px 130px rgba(255,90,54,.20),0 30px 80px rgba(0,0,0,.6)}
.screen{position:relative;width:722px;height:1467px;border-radius:58px;overflow:hidden;background:#0B0D10}
.screen img{position:absolute;left:0;top:-86.9px;width:722px}
.dot{position:absolute;left:50%%;top:20px;width:24px;height:24px;margin-left:-12px;border-radius:50%%;background:#04060A;box-shadow:0 0 0 3px #11151b}
"""
def page(name, w, h, body, extra=""):
    open(f"{out}/{name}.html", "w").write(f"<!doctype html><meta charset=utf-8><style>{CSS % {'w': w, 'h': h}}{extra}</style><div class=bg></div>{body}")
def phone(img): return f'<div class=phone><div class=screen><img src="shots/{img}.png"><div class=dot></div></div></div>'
def shot(name, title, sub, img): page(name, 1080, 1920, f'<div class=head><h1>{title}</h1><p>{sub}</p></div>{phone(img)}')
shot("01-live-speed", "Premium dial.<br><em>Live</em> GPS speed", "Speed, distance, average and top speed at a glance.", "ride")
shot("02-ride-badge", "Turn every ride<br>into a <em>badge</em>", "Share to WhatsApp Status or Instagram, or save it.", "badge")
shot("03-achievements", "Unlock <em>11</em><br>achievements", "Rewards for distance, streaks, and early or late rides.", "awards")
shot("04-ride-history", "Every ride,<br><em>saved</em>", "Distance, speeds and time, kept on your phone.", "history")
rows = "".join(f'<div class=row><span class=tick>✓</span>{t}</div>' for t in ["No account or sign-up", "No ads, no analytics", "Your rides stay on your phone", "Works without internet"])
page("05-private", 1080, 1920, f"""<div class=head><h1>Private by<br><em>design</em></h1><p>Ride. Record. Share only what you choose.</p></div>
<img class=mark src="icon.png"><div class=rows>{rows}</div><div class=foot>RIDO<em>VANE</em> &nbsp;·&nbsp; YOUR RIDE. YOUR NUMBERS.</div>""",
 ".mark{position:absolute;left:50%;margin-left:-150px;top:480px;width:300px;height:300px;border-radius:70px;box-shadow:0 0 0 2px #2E3641,0 40px 120px rgba(255,90,54,.35)}"
 ".rows{position:absolute;left:120px;right:120px;top:900px}.row{display:flex;align-items:center;gap:34px;font-size:50px;font-weight:700;padding:34px 0;border-bottom:2px solid #1F252E}"
 ".tick{flex:none;width:68px;height:68px;border-radius:50%;background:#FF5A36;color:#0B0D10;font-size:42px;display:flex;align-items:center;justify-content:center;font-weight:900}"
 ".foot{position:absolute;left:0;right:0;bottom:90px;text-align:center;font-size:30px;letter-spacing:5px;font-weight:800;color:#7C8593}.foot em{color:#FF5A36}")
# feature graphic 1024x500
def mini(img, left, top): return f'<div class=mp style="left:{left}px;top:{top}px"><div class=ms><img src="shots/{img}.png"></div></div>'
page("feature-graphic", 1024, 500, f"""<img class=mark src="icon.png"><div class=word>RIDO<em>VANE</em></div><div class=tag>YOUR RIDE. YOUR NUMBERS.</div>
<div class=chips><span>GPS speedometer</span><span>Ride badges</span><span>Achievements</span></div>{mini('ride', 650, 62)}{mini('badge', 830, 118)}""",
 ".mark{position:absolute;left:64px;top:72px;width:96px;height:96px;border-radius:24px;box-shadow:0 0 0 2px #2E3641}"
 ".word{position:absolute;left:62px;top:182px;font-size:92px;font-weight:900;letter-spacing:4px;line-height:1}.word em{color:#FF5A36}"
 ".tag{position:absolute;left:66px;top:292px;font-size:21px;letter-spacing:5px;font-weight:700;color:#8C95A2}"
 ".chips{position:absolute;left:64px;top:352px;display:flex;gap:12px}.chips span{font-size:18px;font-weight:700;padding:9px 15px;border-radius:30px;background:#171C24;border:1.5px solid #2B323C;color:#DDE2E8}"
 ".mp{position:absolute;width:188px;height:520px;border-radius:30px;background:#171B22;padding:6px;box-shadow:0 0 0 1.5px #2E3641,0 20px 50px rgba(0,0,0,.55)}"
 ".ms{position:relative;width:176px;height:508px;border-radius:24px;overflow:hidden}.ms img{position:absolute;left:0;top:-23px;width:176px}")
print("ok")
