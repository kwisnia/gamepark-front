import { SearchIcon } from "@chakra-ui/icons";
import { InputGroup, InputLeftElement, Text } from "@chakra-ui/react";
import {
  AutoComplete,
  AutoCompleteInput,
  AutoCompleteItem,
  AutoCompleteList,
} from "@choc-ui/chakra-autocomplete";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import useSWR from "swr";
import { useDebouncedCallback } from "use-debounce";
import { GameListElement } from "../types/game";

const GameAutocomplete = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const trimmed = searchQuery.trim().toLowerCase();
  const { data: games } = useSWR<GameListElement[]>(
    trimmed
      ? `/games?page=1&pageSize=5&search=${encodeURIComponent(
          trimmed
        )}&sort=aggregated_rating.desc`
      : null
  );

  const handleSearchChange = useDebouncedCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
    },
    400
  );

  return (
    <AutoComplete
      emptyState={
        trimmed ? (
          <Text align="center" fontWeight="bold">
            No games found
          </Text>
        ) : null
      }
      onSelectOption={(option) => {
        router.push(`/games/${option.item.value}`);
      }}
    >
      <InputGroup>
        <InputLeftElement pointerEvents="none">
          <SearchIcon />
        </InputLeftElement>
        <AutoCompleteInput
          placeholder="Search..."
          onChange={handleSearchChange}
        />
      </InputGroup>
      <AutoCompleteList zIndex={10}>
        {(games ?? []).map((game) => (
          <AutoCompleteItem
            value={game.slug}
            label={game.name}
            key={game.slug}
            className="z-10"
          >
            <Link href={`/games/${game.slug}`}>{game.name}</Link>
          </AutoCompleteItem>
        ))}
      </AutoCompleteList>
    </AutoComplete>
  );
};

export default GameAutocomplete;
