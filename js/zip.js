/* A tiny zip writer (no compression: the photos are already JPEGs). */
window.RBZip = function (files) {
  var table = [], n, c, k;
  for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
  function crc(u) { var x = 0xffffffff; for (var i = 0; i < u.length; i++) x = table[(x ^ u[i]) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; }
  function head(sig, size) { var v = new DataView(new ArrayBuffer(size)); v.setUint32(0, sig, true); return v; }
  var parts = [], dir = [], at = 0, dirSize = 0;
  files.forEach(function (f) {
    var name = new TextEncoder().encode(f.name), sum = crc(f.data), local = head(0x04034b50, 30), entry = head(0x02014b50, 46);
    local.setUint16(4, 20, true); local.setUint16(12, 33, true); local.setUint32(14, sum, true); local.setUint32(18, f.data.length, true); local.setUint32(22, f.data.length, true); local.setUint16(26, name.length, true);
    entry.setUint16(4, 20, true); entry.setUint16(6, 20, true); entry.setUint16(14, 33, true); entry.setUint32(16, sum, true); entry.setUint32(20, f.data.length, true); entry.setUint32(24, f.data.length, true); entry.setUint16(28, name.length, true); entry.setUint32(42, at, true);
    parts.push(local.buffer, name, f.data); dir.push(entry.buffer, name); at += 30 + name.length + f.data.length; dirSize += 46 + name.length;
  });
  var end = head(0x06054b50, 22);
  end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, dirSize, true); end.setUint32(16, at, true);
  return new Blob(parts.concat(dir, [end.buffer]), { type: "application/zip" });
};
