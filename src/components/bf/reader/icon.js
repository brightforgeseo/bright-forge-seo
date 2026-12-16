const marks = {
  "link": "<path d=\"M10 13a5 5 0 0 0 7 .5l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.5l-4 4a5 5 0 0 0 7 7l2-2\"/>",
  "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
  "book": "<path d=\"M12 5Q7 2 2 4v15q5-2 10 1 5-3 10-1V4Q17 2 12 5v15\"/>",
  "mark": "<path d=\"M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5z\"/>",
  "list": "<path d=\"M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1\"/>",
  "down": "<path d=\"m6 9 6 6 6-6\"/>",
  "plus": "<path d=\"M4 12h16M12 4v16\"/>",
  "play": "<path d=\"M6.5 4.6c0-1.4.8-1.9 2-1.2L20 10.8c1 .7 1 1.7 0 2.4L8.5 20.6c-1.2.7-2 .2-2-1.2z\" stroke=\"none\" fill=\"currentColor\"/>",
  "search": "<circle cx=\"10.5\" cy=\"10.5\" r=\"7.5\"/><path d=\"m16 16 5.5 5.5\"/>",
  "spark": "<path d=\"M12 2v20M2 12h20M5 5l14 14M5 19 19 5\"/>",
  "reset": "<path d=\"M3 5v6h6M4 9a8 8 0 1 1 1 8\"/>",
  "check": "<path d=\"m4 13 5 5 11-12\"/>",
  "close": "<path d=\"m6 6 12 12M18 6 6 18\"/>",
  "chart": "<path d=\"M3 3v18h18M6 9l4 4 4-7 6 10\"/>"
};

// Only static, locally defined paths are emitted.
export function icon(name) {
  if (!Object.hasOwn(marks, name)) return "";
  return '<svg class="ic i-' + name + '" aria-hidden="true" viewBox="0 0 24 24">' + marks[name] + "</svg>";
}
