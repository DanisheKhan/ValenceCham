/**
 * Parses an MDL V2000 SDF file (such as NIH PubChem 3D conformers)
 * into centered 3D atom coordinates and bond index pairs.
 */
export function parseSdf(text) {
  const lines = text.split(/\r?\n/);
  if (lines.length < 4) {
    throw new Error("Invalid SDF content");
  }

  const countsLine = lines[3];
  const atomCount = parseInt(countsLine.slice(0, 3).trim(), 10);
  const bondCount = parseInt(countsLine.slice(3, 6).trim(), 10);

  if (Number.isNaN(atomCount) || Number.isNaN(bondCount)) {
    throw new Error("Invalid SDF counts line");
  }

  const atoms = [];
  let sumX = 0;
  let sumY = 0;
  let sumZ = 0;

  for (let i = 0; i < atomCount; i++) {
    const line = lines[4 + i];
    const x = parseFloat(line.slice(0, 10).trim());
    const y = parseFloat(line.slice(10, 20).trim());
    const z = parseFloat(line.slice(20, 30).trim());
    const element = line.slice(31, 34).trim();
    atoms.push({ x, y, z, element });
    sumX += x;
    sumY += y;
    sumZ += z;
  }

  // Center molecule around origin for balanced rotation
  const cx = sumX / atomCount;
  const cy = sumY / atomCount;
  const cz = sumZ / atomCount;

  const centeredAtoms = atoms.map((atom) => ({
    x: atom.x - cx,
    y: atom.y - cy,
    z: atom.z - cz,
    element: atom.element,
  }));

  const bonds = [];
  const bondStart = 4 + atomCount;
  for (let i = 0; i < bondCount; i++) {
    const line = lines[bondStart + i];
    const from = parseInt(line.slice(0, 3).trim(), 10) - 1;
    const to = parseInt(line.slice(3, 6).trim(), 10) - 1;
    const order = parseInt(line.slice(6, 9).trim(), 10) || 1;
    if (from >= 0 && to >= 0 && from < atomCount && to < atomCount) {
      bonds.push({ from, to, order });
    }
  }

  return { atoms: centeredAtoms, bonds };
}
