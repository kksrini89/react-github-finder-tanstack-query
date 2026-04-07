import type { GithubUser } from "../types";

type UserSuggestionsProps = {
  suggestions: GithubUser[];
  show: boolean;
  onSelect: (username: string) => void;
};

const UserSuggestions = ({ suggestions, show, onSelect }: UserSuggestionsProps) => {
  if (!show) return;
  return (
    <ul className="suggestions">
      {suggestions.slice(0, 5).map((user: GithubUser) => (
        <li
          key={user.login}
          onClick={() => onSelect(user.login)}
        >
          <img src={user.avatar_url} alt={user.login} className="avatar-xs" />
          {user.login}
        </li>
      ))}
    </ul>
  );
};

export default UserSuggestions;
