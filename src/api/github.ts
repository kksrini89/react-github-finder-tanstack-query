export async function fetchGithubUser(username: string) {
  const res = await fetch(
    `${import.meta.env.VITE_GITHUB_API_URL}/users/${username}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch user data: ${res.status}`);
  }

  const data = await res.json();
  console.log(data);
  return data;
}
