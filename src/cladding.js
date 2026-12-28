// У дома 53 со двора швы идут по простенкам, со стороны переулка плиты уложены с постоянным шагом.
export const yardPanel = 0xede4ce,
  yardJoint = 0xc3bba9,
  railwayPanel = 0xe7dabe,
  railwayJoint = 0xb5aa94,
  endPanel = 0xe7dec6

export function windowColumns(openings) {
  return [...new Map(openings.map(([x, , width]) => [x, width]))].sort(([a], [b]) => a - b)
}

export function yardJoints({ b }, left, right, bottom, top, front, columns) {
  let edge = left
  for (const [u, w] of columns) {
    const end = u - w / 2
    if (end - edge > 0.22)
      b((edge + end) / 2, front + 0.001, (bottom + top) / 2, 0.016, 0.011, top - bottom, yardJoint)
    edge = u + w / 2
  }
  b((left + right) / 2, front + 0.002, top - 1.01, right - left, 0.012, 0.021, yardJoint)
}

export function railwayJoints({ b }, left, right, bottom, top, front, windows, first, pitch, floors) {
  // У лестничных окон между этажами и сплошных витражей прерываем шов на ширину проёма.
  function horizontal(z, thickness, color) {
    const gaps = windows.filter(([, y, , h]) => Math.abs(z - y) < h / 2 + 0.02).sort(([a], [c]) => a - c)
    let edge = left
    for (const [u, w] of gaps) {
      const end = u - w / 2
      if (end > edge) b((edge + end) / 2, front + 0.008, z, end - edge, 0.019, thickness, color)
      edge = Math.max(edge, u + w / 2)
    }
    if (right > edge) b((edge + right) / 2, front + 0.008, z, right - edge, 0.019, thickness, color)
  }
  for (let i = 0; i < floors; i++) {
    horizontal(first + i * pitch - 0.9, 0.027, railwayJoint)
    horizontal(first + i * pitch + 0.92, 0.016, 0xc9bca5)
  }
  for (let u = right - 1.54; u > left; u -= 1.54) {
    if (windows.some(([x, , size]) => Math.abs(u - x) < size / 2 + 0.02)) continue
    b(u, front + 0.011, (top + bottom) / 2, 0.019, 0.018, top - bottom, railwayJoint)
  }
}
