import { describe, expect, it } from "vitest";

import Account from "./account.model";
import Tag from "./tag.model";
import User from "./user.model";

describe("data-model safety defaults", () => {
  it("excludes password hashes from account queries by default", () => {
    expect(Account.schema.path("password").options.select).toBe(false);
  });

  it("requires account ownership and provider identity fields", () => {
    expect(Account.schema.path("userId").options.required).toBe(true);
    expect(Account.schema.path("provider").options.required).toBe(true);
    expect(Account.schema.path("providerAccountId").options.required).toBe(
      true
    );
  });

  it("keeps provider identities unique within each provider", () => {
    const providerIdentityIndex = Account.schema.indexes().find(
      ([fields]) =>
        fields.provider === 1 && fields.providerAccountId === 1
    );

    expect(providerIdentityIndex?.[1].unique).toBe(true);
  });

  it("requires core user identity fields", () => {
    expect(User.schema.path("name").options.required).toBe(true);
    expect(User.schema.path("username").options.required).toBe(true);
    expect(User.schema.path("email").options.required).toBe(true);
  });

  it("stores the question counter under the field used by write actions", () => {
    expect(Tag.schema.path("questions")).toBeDefined();
    expect(Tag.schema.path("question")).toBeUndefined();
  });
});
