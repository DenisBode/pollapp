/** Character code of the letter "A". */
const CHAR_CODE_A = 65;

/**
 * Returns the letter shown in front of an answer (0 -> "A", 1 -> "B", ...).
 * @param index Position of the answer within its question.
 * @returns The matching capital letter.
 */
export function answerLetter(index: number): string {
  return String.fromCharCode(CHAR_CODE_A + index);
}
