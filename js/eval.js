// A score is { scoreCp, mate } from the side-to-move's perspective.
// Positive = good for the side to move.

export function scoreToCp(score) {
  if (!score) return 0;
  if (score.mate != null) {
    // mate 0 means the side to move is checkmated (negative)
    const sgn = score.mate <= 0 ? -1 : 1;
    return (100000 - Math.abs(score.mate) * 1000) * sgn;
  }
  return score.scoreCp ?? 0;
}

// Value of a move (eval of the position AFTER the move, from the mover's perspective).
export function moverValue(afterEval) {
  return -scoreToCp(afterEval);
}

// how much worse a move is than the reference (engine best value)
export function cpLoss(bestValue, moveValue) {
  return Math.max(0, bestValue - moveValue);
}

export function labelFor(cp) {
  const a = Math.abs(cp);
  if (a <= 20) return { name: "great", color: "#15781b", cls: "great" };
  if (a <= 50) return { name: "good", color: "#176b2d", cls: "good" };
  if (a <= 100) return { name: "inaccuracy", color: "#e8912d", cls: "inaccuracy" };
  if (a <= 300) return { name: "mistake", color: "#eb6a1b", cls: "mistake" };
  return { name: "blunder", color: "#e5484d", cls: "blunder" };
}

export function formatScore(score) {
  if (!score) return "?";
  if (score.mate != null && score.mate !== 0) {
    return "M" + Math.abs(score.mate);
  }
  const cp = score.scoreCp ?? 0;
  const pawns = cp / 100;
  if (pawns === 0) return "0.0";
  return (pawns > 0 ? "+" : "") + pawns.toFixed(2);
}

export function formatCpl(cp) {
  return Math.max(0, Math.round(cp)) + "cp";
}

export function gameRating(stats) {
  if (!stats.guessed) return { pct: 0, avg: 0, grade: "No moves guessed" };
  const pct = (stats.correct / stats.guessed) * 100;
  const avg = Math.round(stats.cpLoss / stats.guessed);
  let grade;
  if (pct >= 80) grade = "Outstanding — you're reading the master's mind";
  else if (pct >= 60) grade = "Great — very strong prediction";
  else if (pct >= 40) grade = "Solid — a decent understanding";
  else if (pct >= 20) grade = "Shaky — focus on the critical moments";
  else grade = "Tough game — learn from the engine lines";
  return { pct, avg, grade };
}