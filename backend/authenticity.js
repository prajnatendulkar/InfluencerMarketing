
function calculateAuthenticity(comments) {
    if (!comments || comments.length === 0) {
        return null;
    }

    const total = comments.length;

    // Clean comments
    const cleaned = comments.map(comment =>
        String(comment).toLowerCase().trim().replace(/\s+/g, " ")
    );

    // 1. Meaningfulness: comments containing at least 4 words
    const meaningful = cleaned.filter(comment =>
        comment.split(" ").filter(Boolean).length >= 4
    ).length;

    const M = (meaningful / total) * 100;

    // 2. Diversity: percentage of unique comments
    const unique = new Set(cleaned);
    const D = (unique.size / total) * 100;

    // 3. Repetition: percentage of comments repeated
    const repeated = cleaned.filter(comment =>
        cleaned.filter(c => c === comment).length > 1
    ).length;

    const R = (repeated / total) * 100;

    // 4. Spam-like comments: simple rule-based detection
    const spam = cleaned.filter(comment => {
        const words = comment.split(" ").filter(Boolean);
        return words.length <= 2 || /(.)\1{4,}/.test(comment);
    }).length;

    const S = (spam / total) * 100;

    // Final formula from the project report
    const A =
        0.40 * M +
        0.25 * D +
        0.20 * (100 - R) +
        0.15 * (100 - S);

    return {
        authenticity: Number(A.toFixed(2)),
        meaningfulness: Number(M.toFixed(2)),
        diversity: Number(D.toFixed(2)),
        repetition: Number(R.toFixed(2)),
        spam: Number(S.toFixed(2))
    };
}

export default calculateAuthenticity;
