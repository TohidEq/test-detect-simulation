import { readFile, writeFile, appendFile } from "node:fs/promises";
import { resolve } from "node:path";

export class FileManager {
  private readonly filePath: string;

  // Resolve file path
  constructor(filePath: string) {
      this.filePath = resolve(filePath);
  }

  // Read file
  async read(): Promise<string> {
    return await readFile(this.filePath, "utf-8");
  }

  // Normal write (overwrites existing content)
  async write(content: string): Promise<void> {
    await writeFile(this.filePath, content, "utf-8");
  }

  // Append content to the end of the file
  async append(content: string): Promise<void> {
    await appendFile(this.filePath, content, "utf-8");
  }
}
