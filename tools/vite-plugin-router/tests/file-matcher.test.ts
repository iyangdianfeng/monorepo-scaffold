/**
 * Unit tests for file-matcher.ts error handling
 */

import { describe, it, expect } from "vitest";
import { convertPathToRoute } from "../src/file-matcher.js";

describe("file-matcher error handling", () => {
  it("should throw error for mismatched brackets", () => {
    expect(() => convertPathToRoute("admin/[id")).toThrow(
      "mismatched brackets"
    );
    expect(() => convertPathToRoute("admin/id]")).toThrow(
      "mismatched brackets"
    );
    expect(() => convertPathToRoute("admin/[[id]")).toThrow(
      "mismatched brackets"
    );
  });

  it("should throw error for empty parameter names", () => {
    expect(() => convertPathToRoute("admin/[]")).toThrow(
      "parameter name cannot be empty"
    );
    expect(() => convertPathToRoute("admin/[[]]")).toThrow(
      "parameter name cannot be empty"
    );
  });

  it("should throw error for invalid parameter names", () => {
    expect(() => convertPathToRoute("admin/[123]")).toThrow(
      "must be a valid JavaScript identifier"
    );
    expect(() => convertPathToRoute("admin/[my-id]")).toThrow(
      "must be a valid JavaScript identifier"
    );
    expect(() => convertPathToRoute("admin/[my id]")).toThrow(
      "must be a valid JavaScript identifier"
    );
  });

  it("should throw error for invalid bracket usage in static segments", () => {
    expect(() => convertPathToRoute("admin/user[s]")).toThrow(
      "brackets can only be used for dynamic parameters"
    );
    // Note: user]s will be caught by mismatched brackets check first
    expect(() => convertPathToRoute("admin/user]s")).toThrow(
      "mismatched brackets"
    );
  });

  it("should accept valid parameter names", () => {
    expect(convertPathToRoute("admin/[id]")).toBe("/admin/$id");
    expect(convertPathToRoute("admin/[userId]")).toBe("/admin/$userId");
    expect(convertPathToRoute("admin/[user_id]")).toBe("/admin/$user_id");
    expect(convertPathToRoute("admin/[_id]")).toBe("/admin/$_id");
  });

  it("should accept valid rest parameters", () => {
    // Empty rest parameter is valid
    expect(convertPathToRoute("files/[...]")).toBe("/files/*");
    // Rest parameter with name
    expect(convertPathToRoute("files/[...path]")).toBe("/files/*");
  });

  it("should accept valid optional parameters", () => {
    expect(convertPathToRoute("docs/[[slug]]")).toBe("/docs/{-$slug}");
    expect(convertPathToRoute("posts/[[postId]]")).toBe("/posts/{-$postId}");
  });
});
