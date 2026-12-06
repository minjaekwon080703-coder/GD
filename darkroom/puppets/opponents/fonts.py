"""Font faces for the Darkroom boards. The /_blob/ ids are font files on the Darkroom canvas artifact."""
F_BT = "/_blob/ce5ef62ca2fe6f88d771be8429a4dbf5"
F_DL = "/_blob/51be6e4f21e6ecefb34df48805c5ee32"
F_TS = "/_blob/b3f69b1ad8b68795d61ed740e48f7965"
PHOTO = "/_blob/629320fc52a2de6bef7898fbe766373e"
BT = "'Boston Traffic', 'Courier New', monospace"
DL = "'28 Days Later', 'Courier New', monospace"
TS = "'Top Secret', 'Courier New', monospace"
W, H = 640, 900

FONTS = (
    f"@font-face{{font-family:'Boston Traffic';src:url({F_BT}) format('truetype');font-display:swap}}\n"
    f"@font-face{{font-family:'28 Days Later';src:url({F_DL}) format('truetype');font-display:swap}}\n"
    f"@font-face{{font-family:'Top Secret';src:url({F_TS}) format('truetype');font-display:swap}}\n"
)
