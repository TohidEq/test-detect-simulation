
const colors = {
    reset: "\x1b[0m",
    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    magenta: "\x1b[35m",
    cyan: "\x1b[36m",
    white: "\x1b[37m",
    gray: "\x1b[90m",
  };

export function colorText(text: string, color: keyof typeof colors = "yellow"): string {
  if (process.env.COLORS==="1") return `${colors[color]}${text}${colors.reset}`;
  return text
}
