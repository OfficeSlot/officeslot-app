import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR =
   process.env.FLOORPLAN_UPLOAD_DIR || "/var/officeslot/floorplans";

export async function saveFloorPlan(
   floorId: string,
   file: File
): Promise<string> {
   await fs.mkdir(UPLOAD_DIR, { recursive: true });
   const filename = `${floorId}_${Date.now()}${path.extname(file.name)}`;
   const filepath = path.join(UPLOAD_DIR, filename);
   const buffer = Buffer.from(await file.arrayBuffer());
   await fs.writeFile(filepath, buffer);
   return filepath;
}
