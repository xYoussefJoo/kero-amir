import { describe, expect, it } from "vitest";
import { move, postPath, postSlides, slugFromPath, step, swipeDirection } from "@/lib/gallery";

describe("post slides", () => {
  it("starts with the cover, then the gallery in order", () => {
    expect(postSlides("/media/cover.webp", ["/media/a.webp", "/media/b.webp"])).toEqual([
      "/media/cover.webp", "/media/a.webp", "/media/b.webp",
    ]);
  });

  it("drops a gallery image that repeats the cover or an earlier image", () => {
    expect(postSlides("/media/a.webp", ["/media/a.webp", "/media/b.webp", "/media/b.webp"])).toEqual([
      "/media/a.webp", "/media/b.webp",
    ]);
  });

  it("is just the gallery when there is no cover", () => {
    expect(postSlides(null, ["/media/a.webp"])).toEqual(["/media/a.webp"]);
  });

  it("is empty for a project without images (the branded cover shows instead)", () => {
    expect(postSlides(null, [])).toEqual([]);
  });
});

describe("step", () => {
  it("moves forward and back", () => {
    expect(step(0, 3, 1)).toBe(1);
    expect(step(2, 3, -1)).toBe(1);
  });

  it("stops at both ends, like Instagram", () => {
    expect(step(2, 3, 1)).toBe(2);
    expect(step(0, 3, -1)).toBe(0);
  });
});

describe("swipe direction", () => {
  it("a left swipe goes to the next image", () => {
    expect(swipeDirection(-80, 5)).toBe(1);
  });

  it("a right swipe goes to the previous image", () => {
    expect(swipeDirection(80, -5)).toBe(-1);
  });

  it("ignores small moves and mostly vertical ones (scrolling)", () => {
    expect(swipeDirection(-20, 0)).toBe(0);
    expect(swipeDirection(-60, 90)).toBe(0);
  });
});

describe("move (dashboard reorder)", () => {
  it("swaps an image with its neighbour", () => {
    expect(move(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
    expect(move(["a", "b", "c"], 2, -1)).toEqual(["a", "c", "b"]);
  });

  it("leaves the list alone at the ends", () => {
    expect(move(["a", "b"], 0, -1)).toEqual(["a", "b"]);
    expect(move(["a", "b"], 1, 1)).toEqual(["a", "b"]);
  });

  it("returns a new list (form state must not be mutated)", () => {
    const list = ["a", "b"];
    expect(move(list, 0, 1)).not.toBe(list);
    expect(list).toEqual(["a", "b"]);
  });
});

describe("post links", () => {
  it("a post lives under /<locale>/work/<slug>", () => {
    expect(postPath("en", "moonlight-tea")).toBe("/en/work/moonlight-tea");
  });

  it("reads the open post back from the address", () => {
    expect(slugFromPath("/de/work/moonlight-tea")).toBe("moonlight-tea");
    expect(slugFromPath("/de/work/moonlight-tea/")).toBe("moonlight-tea");
  });

  it("no post on the home page or other pages", () => {
    expect(slugFromPath("/en")).toBeNull();
    expect(slugFromPath("/en/work")).toBeNull();
    expect(slugFromPath("/admin/projects")).toBeNull();
  });
});
