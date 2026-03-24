import type { User } from '../../entity/user.entity.js';
import type { ProfileViewType } from '../../types/profile/profile-view.type.js';

export const ProfileMapToViewDto = (user: User): ProfileViewType => ({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    birthday: user.birthday,
    avatar: user.avatar,
    email: user.email,
    reviews: (user.reviews ?? []).map((review) => ({
        id: review.id,
        score: review.score,
        comment: review.comment,
        createdAt: review.createdAt,
        vinyl: review.vinyl
            ? {
                  id: review.vinyl.id,
                  name: review.vinyl.name,
                  authorName: review.vinyl.authorName,
                  image: review.vinyl.image,
                  price: review.vinyl.price,
                  description: review.vinyl.description,
                  averageScore: review.vinyl.averageScore,
              }
            : null,
    })),
    purchases: (user.purchases ?? []).map((purchase) => ({
        id: purchase.id,
        amount: purchase.amount,
        status: purchase.status,
        createdAt: purchase.createdAt,
        vinyl: purchase.vinyl
            ? {
                  id: purchase.vinyl.id,
                  name: purchase.vinyl.name,
                  authorName: purchase.vinyl.authorName,
                  image: purchase.vinyl.image,
                  price: purchase.vinyl.price,
                  description: purchase.vinyl.description,
                  averageScore: purchase.vinyl.averageScore,
              }
            : null,
    })),
});
