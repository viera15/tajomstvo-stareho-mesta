export function paintAnna(context, x, y) {
  const rect = (left, top, width, height, color) => {
    context.fillStyle = color;
    context.fillRect(left, top, width, height);
  };
  const poly = (points, color) => {
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fillStyle = color;
    context.fill();
  };

  context.save();
  context.translate(x - 564, y - 211);
  // Anna, hand-pixelled silhouette, shawl and long skirt.
  rect(577, 215, 13, 10, "#3e2d26");
  rect(583, 211, 17, 9, "#50382d");
  rect(581, 218, 22, 15, "#342b28");
  rect(585, 219, 16, 18, "#c5a183");
  rect(597, 226, 5, 7, "#d8b18c");
  rect(582, 218, 18, 6, "#4a3328");
  rect(582, 223, 5, 14, "#4a3328");
  rect(584, 236, 7, 7, "#a88a72");
  poly(
    [
      [577, 241],
      [599, 239],
      [608, 266],
      [603, 282],
      [573, 282],
      [567, 265],
    ],
    "#59645b",
  );
  poly(
    [
      [575, 240],
      [588, 249],
      [600, 240],
      [597, 256],
      [579, 258],
    ],
    "#938e72",
  );
  rect(568, 252, 7, 24, "#6f7566");
  rect(569, 273, 9, 8, "#c3a183");
  rect(601, 253, 7, 22, "#535e54");
  rect(596, 270, 10, 7, "#c3a183");
  poly(
    [
      [577, 272],
      [600, 272],
      [616, 313],
      [564, 313],
    ],
    "#343c39",
  );
  poly(
    [
      [583, 277],
      [588, 277],
      [585, 310],
      [577, 310],
    ],
    "#4b5148",
  );
  rect(565, 313, 20, 5, "#272926");
  rect(597, 313, 19, 5, "#272926");
  context.restore();
}
