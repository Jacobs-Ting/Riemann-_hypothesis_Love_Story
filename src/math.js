export const notes =
  '<h2>零點與臨界線</h2>在 Re(s) > 1 時，ζ(s) = Σ n⁻ˢ。把它寫成遍及質數的乘積 ∏ (1 − p⁻ˢ)⁻¹，就能看出它和質數的關係。<p>黎曼猜想主張所有非平凡零點都在 Re(s) = ½ 上。圖中只列出正虛部最小的三個近似值，數值驗算無法代替證明。</p><svg style="width:100%;height:145px" viewBox="0 0 320 145"><path d="M20 125H300M65 135V5M205 135V5"/><path stroke="#ba563a" stroke-dasharray="4" d="M135 125V5"/><g fill="#ba563a" stroke="none"><circle cx="135" cy="68" r="4"/><circle cx="135" cy="41" r="4"/><circle cx="135" cy="25" r="4"/><text x="145" y="72">14.135 i</text><text x="145" y="45">21.022 i</text><text x="145" y="20">25.011 i</text><text x="60" y="143">0　　　　 ½　　　　1</text></g></svg><p>1 + 2 + 3 + … 的部分和是 N(N+1)/2，會發散。−1/12 是解析延拓後的 ζ(−1)，並非普通加總的結果。</p>';
export function lab() {
  let canvas = document.querySelector("article canvas"),
    ctx = canvas.getContext("2d"),
    [n, p] = document.querySelectorAll("article input");
  function draw() {
    let sum = 0;
    for (let k of [0, 1]) {
      ctx.strokeStyle = k ? "#bd553d" : "#338578";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 460; i++) {
        let x = i / 45,
          y = 78 + 39 * Math.sin(x) + 13 * Math.sin(2 * x),
          error =
            38 * (Math.sin(x + p.value / 10) - Math.sin(x)) +
            (42 / n.value) * Math.cos(4 * x);
        sum += error ** 2 / 920;
        ctx.lineTo(i, y + k * error);
      }
      ctx.stroke();
    }
    document.querySelector("output").textContent =
      "項數 " +
      n.value +
      "　相位 " +
      p.value / 10 +
      "　均方根誤差 " +
      Math.sqrt(sum).toFixed(2);
  }
  n.oninput = p.oninput = () => {
    ctx.clearRect(0, 0, 460, 170);
    draw();
  };
  draw();
}
