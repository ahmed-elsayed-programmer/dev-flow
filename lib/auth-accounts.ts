import "server-only";

import mongoose from "mongoose";
import slugify from "slugify";

import Account, { IAccountDoc } from "@/database/account.model";
import User, { IUserDoc } from "@/database/user.model";

import DBConnect from "./mongoose";
import { SignInWithOAuthSchema } from "./validations";

export async function findAccountByProviderIdentity(
  provider: string,
  providerAccountId: string,
  includePassword = false
): Promise<IAccountDoc | null> {
  await DBConnect();

  const query = Account.findOne({ provider, providerAccountId });

  if (includePassword) {
    query.select("+password");
  }

  return query.exec();
}

export async function findUserById(
  userId: mongoose.Types.ObjectId
): Promise<IUserDoc | null> {
  await DBConnect();
  return User.findById(userId).exec();
}

export async function persistVerifiedOAuthIdentity(
  params: SignInWithOAuthParams
): Promise<void> {
  const validated = SignInWithOAuthSchema.parse(params);
  const { provider, providerAccountId, user } = validated;

  await DBConnect();

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const username = slugify(user.username, {
      lower: true,
      strict: true,
      trim: true,
    });

    let existingUser = await User.findOne({ email: user.email }).session(
      session
    );

    if (!existingUser) {
      [existingUser] = await User.create(
        [
          {
            name: user.name,
            username,
            email: user.email,
            image: user.image,
          },
        ],
        { session }
      );
    } else {
      const updatedData: { name?: string; image?: string } = {};

      if (existingUser.name !== user.name) updatedData.name = user.name;
      if (existingUser.image !== user.image) updatedData.image = user.image;

      if (Object.keys(updatedData).length > 0) {
        await User.updateOne(
          { _id: existingUser._id },
          { $set: updatedData },
          { session }
        );
      }
    }

    await Account.updateOne(
      { provider, providerAccountId },
      {
        $setOnInsert: {
          userId: existingUser._id,
          name: user.name,
          image: user.image,
          provider,
          providerAccountId,
        },
      },
      { upsert: true, session }
    );

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
}
