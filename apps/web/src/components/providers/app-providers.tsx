"use client";

import {
  createTheme,
  MantineProvider,
  type MantineColorsTuple,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

// Dusty plum palette derived from #503448
const plum: MantineColorsTuple = [
  "#fdf8fb", // 0 — near white (card surfaces)
  "#f5eff3", // 1 — warm pinkish white (page background)
  "#ddd0d9", // 2 — pale mauve (subtle borders)
  "#c4b4bf", // 3 — light mauve gray (borders, dividers)
  "#9e8a99", // 4 — dusty lavender gray (placeholder text)
  "#7a6475", // 5 — warm plum gray (secondary text)
  "#503448", // 6 — primary plum ★
  "#4a3045", // 7 — muted eggplant (hover states, headers)
  "#3b2436", // 8 — dark plum (shadows, sidebars)
  "#1a0f18", // 9 — deep plum black (text)
];

const theme = createTheme({
  primaryColor: "plum",
  colors: {
    plum,
  },
  black: "#1a0f18",
  white: "#ffffff",
  fontFamily: '"Lato", sans-serif',
  fontFamilyMonospace:
    'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Courier New", monospace',
  headings: {
    fontFamily: '"Alice", serif',
  },
  components: {
    Button: {
      defaultProps: {
        radius: "xl",
      },
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <MantineProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <Notifications />
        {children}
      </QueryClientProvider>
    </MantineProvider>
  );
}
