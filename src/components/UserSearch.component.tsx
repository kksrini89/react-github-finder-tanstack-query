import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from 'use-debounce';
import UserCard from "./UserCard.component";
import { fetchGithubUser, searchGithubUser } from "../api/github";
import RecentSearches from "./RecentSearches.component";
import UserSuggestions from "./UserSuggestions.component";

const UserSearch = () => {
  const [username, setUsername] = useState("");
  const [submittedUsername, setSubmittedUsername] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const storedSearches = localStorage.getItem('recentSearches');
    return storedSearches ? JSON.parse(storedSearches) : [];
  });
  const [debouncedUsername] = useDebounce(username, 300);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // query to fetch for the specific github user
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["users", submittedUsername],
    queryFn: () => fetchGithubUser(submittedUsername),
    enabled: !!submittedUsername,
  });

  // query to fetch suggestions based on the current input
  const { data: suggestions } = useQuery({
    queryKey: ['github-user-suggestions', debouncedUsername],
    queryFn: () => searchGithubUser(debouncedUsername),
    enabled: debouncedUsername?.length > 1,
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedUsername = username.trim();
    if (!trimmedUsername) return;
    setSubmittedUsername(trimmedUsername);
    setUsername("");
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
        <div className="dropdown-wrapper">
          <input
            id="usernameId"
            type="text"
            placeholder="Enter Github UserName..."
            value={username}
            onChange={(e) => {
              const value = e.target.value;
              setUsername(e.target.value);
              setShowSuggestions(value.trim().length > 1);
            }}
          />

          {
            showSuggestions && suggestions?.length > 0 && (
              <UserSuggestions suggestions={suggestions} show={showSuggestions} onSelect={(userLogin: string) => {
                setShowSuggestions(false);
                setUsername(userLogin);
                if(userLogin !== submittedUsername) {
                  setSubmittedUsername(userLogin);
                } else {
                  refetch();
                }

                // also add to recent searches if not already present
                setRecentSearches((prev) => {
                  const updatedSearches = [
                    userLogin,
                    ...prev.filter((u) => u !== userLogin),
                  ];
                  return updatedSearches.slice(0, 5);
                });
              }}/>
            )
          }

        </div>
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
