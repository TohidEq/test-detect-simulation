import { FileManager } from "./file-manager.js";

console.log("RUNNING TEST-DETECT...");

const x = process.env.NAME;
console.log(x)

const xx = new FileManager("./src/types.ts");
const yy = await xx.read()
console.log(yy)

const zz = new FileManager("./files/a.txt");
await zz.write("abcd\nefg")
await zz.append("appended\ntest")
