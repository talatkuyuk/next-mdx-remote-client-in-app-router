import { NextRequest } from "next/server";
import { expect, test } from "vitest";

import { GET } from "@/app/api/mdx-content/route";
import { getSource } from "@/utils/file";

const request = async (query: string) => {
  const response = await GET(
    new NextRequest(`http://localhost:3000/api/mdx-content${query}`),
  );

  return response.json();
};

test.each([
  ["?slug=test-basic-mdx", "test-basic.mdx", "mdx"],
  ["?slug=test-markdown-md", "test-markdown.md", "md"],
])("/api/mdx-content%s returns the source", async (query, file, format) => {
  expect(await request(query)).toEqual({
    source: await getSource(file),
    format,
  });
});

test.each([
  ["", "Please add a query param 'slug' ending with '-mdx' or '-md'"],
  [
    "?slug=test-basic",
    "Wrong query parameter 'slug' which should end with '-mdx' or '-md'",
  ],
  ["?slug=unknown-mdx", "The source file could not found"],
])("/api/mdx-content%s returns an error", async (query, error) => {
  expect(await request(query)).toEqual({ error });
});
