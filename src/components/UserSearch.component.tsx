import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import UserCard from "./UserCard.component";
import { fetchGithubUser } from "../api/github";
import RecentSearches from "./RecentSearches.component";

const UserSearch = () => {
  const [username, setUsername] = useState("");
  const [submittedUsername, setSubmittedUsername] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const storedSearches = localStorage.getItem('recentSearches');
    return storedSearches ? JSON.parse(storedSearches) : [];
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["users", submittedUsername],
    queryFn: () => fetchGithubUser(submittedUsername),
    enabled: !!submittedUsername,
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedUsername = username.trim();
    if (!trimmedUsername) return;
    setSubmittedUsername(trimmedUsername);
    setRecentSearches((prev) => {
      const updatedSearches = [
        trimmedUsername,
        ...prev.filter((u) => u !== trimmedUsername),
      ];
      return updatedSearches.slice(0, 5);
    });
  };

  // Load recent searches from localStorage on component mount
  useEffect(() => {
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  return (
    <>
      <form onSubmit={handleSubmit} className="form">
        <input
          id="usernameId"
          type="text"
          placeholder="Enter Github UserName..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>
      {isLoading && <p className="status">Loading...</p>}
      {isError && <p className="status error">{error?.message}</p>}

      {data && <UserCard user={data} />}
      {recentSearches.length > 0 && (
        <RecentSearches
          users={recentSearches}
          onSelect={(username) => {
            setUsername(username);
            setSubmittedUsername(username);
          }}
        />
      )}
    </>
  );
};

export default UserSearch;
