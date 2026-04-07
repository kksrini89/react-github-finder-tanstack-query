export async function fetchGithubUser(username: string) {
  const res = await fetch(
    `${import.meta.env.VITE_GITHUB_API_URL}/users/${username}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch user data: ${res.status}`);
  }

  const data = await res.json();
  console.log(`Fetched user data for ${username}:`, data);
  return data;
}

export async function searchGithubUser(query: string) {
  const res = await fetch(
    `${import.meta.env.VITE_GITHUB_API_URL}/search/users?q=${query}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch user data: ${res.status}`);
  }

  const data = await res.json();
  console.log(`Fetched user suggestions for "${query}":`, data);
  return data.items;
}
