export type UpdateDataFromReview = {
    id: string;
    averageScore: number;
    firstReview: { id: string } | null;
};
