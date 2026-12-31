// Ось X направлена от бульвара во двор, Y вдоль бульвара в сторону дома 51.
// За плоскость стены на 70 см выходит облицовка жилого крыла.
export const wingWest = -6.3
export const annexFront = wingWest - 0.7 - 7.2
export const pharmacyFront = annexFront - 6.1
export const driveY = 28.7
export const driveWidth = 4.1
export const north51 = 36
export const length51 = 70.5
export const south51 = north51 + length51
export const center51 = north51 + length51 / 2

// На снимке между торцами около 82 пикселей при длине дома 51 в 520 пикселей.
// Дом 49 выступает к бульвару, ось проезда проходит чуть ближе к его торцу.
export const north49 = south51 + 11
export const drive49Y = north49 - 5
export const drive49Width = 6
export const drive49Near = drive49Y - drive49Width / 2
export const drive49Far = drive49Y + drive49Width / 2

// У трёх домов по переулку общие линии витрин и жилой облицовки.
// Толщина обшивки у 20/1 отличается от обоих корпусов 53.
export const storefront = -20.44
const panelLine = -13.05
export const streetWall = panelLine + 0.7
export const streetWall201 = panelLine + 0.34
export const railwayCenterY = -32.5
