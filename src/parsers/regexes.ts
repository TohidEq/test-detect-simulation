export function getRegexDeleteComment(
  commentSign: string,
  commentType: "inline" | "line" = "line",
): RegExp {
  if (commentType === "line") {
    switch (commentSign) {
      case "//":
        return new RegExp(/^[ \t]*\/\/.*(?:\r?\n|$)/gm);
      case "#":
        return new RegExp(/^[ \t]*#.*(?:\r?\n|$)/gm);
      default: // default: "//"
        return new RegExp(/^[ \t]*\/\/.*(?:\r?\n|$)/gm);
    }
  } else {
    switch (commentSign) {
      case "//":
        return new RegExp(/[ \t]+\/\/.*$/gm);
      case "#":
        return new RegExp(/[ \t]+#.*$/gm);
      default: // default: "//"
        return new RegExp(/[ \t]+\/\/.*$/gm);
    }
  }
}

export function getRegexTrimEveryLine(): RegExp {
  return new RegExp(/^[ \t]+|[ \t]+$/, "gm");
}
