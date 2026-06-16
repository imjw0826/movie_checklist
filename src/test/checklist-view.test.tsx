import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { directors } from "@/data/directors";
import { ChecklistView } from "@/components/checklist/checklist-view";
import type { MovieState } from "@/types/movie";

describe("ChecklistView", () => {
  it("filters movies by search", async () => {
    const user = userEvent.setup();
    const bongJoonHo = directors.find((director) => director.id === "bong-joon-ho")!;
    const states: Record<string, MovieState> = {
      parasite: { movieId: "parasite", watched: true, rating: 5, updatedAt: null },
      oldboy: { movieId: "oldboy", watched: false, rating: null, updatedAt: null },
    };

    render(
      <ChecklistView
        directors={[bongJoonHo]}
        movieStates={states}
        syncSnapshot={{ lastSyncedAt: null, pendingCount: 0 }}
        onToggleWatched={vi.fn()}
        onSetRating={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText("감독명 또는 영화명 검색"), "기생충");
    await user.click(screen.getByRole("button", { name: /봉준호/ }));

    expect(screen.getByText("기생충")).toBeInTheDocument();
    expect(screen.queryByText("올드보이")).not.toBeInTheDocument();
  });

  it("fires callbacks for ratings", async () => {
    const user = userEvent.setup();
    const bongJoonHo = directors.find((director) => director.id === "bong-joon-ho")!;
    const onToggleWatched = vi.fn();
    const onSetRating = vi.fn();

    render(
      <ChecklistView
        directors={[bongJoonHo]}
        movieStates={{}}
        syncSnapshot={{ lastSyncedAt: null, pendingCount: 0 }}
        onToggleWatched={onToggleWatched}
        onSetRating={onSetRating}
      />,
    );

    await user.click(screen.getByRole("button", { name: /봉준호/ }));
    await user.click(screen.getAllByLabelText("0.5점")[0]);

    expect(onToggleWatched).not.toHaveBeenCalled();
    expect(onSetRating).toHaveBeenCalledWith("barking-dogs-never-bite", 0.5);
  });
});
