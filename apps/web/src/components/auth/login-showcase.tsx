import { Box, Stack, Text, Title } from "@mantine/core";
import Image from "next/image";

export function LoginShowcase() {
  return (
    <Box className="flex h-full flex-col justify-between px-10 py-10">
      <Stack className="max-w-[650px] gap-4">
        <Title
          className="max-w-xl text-5xl leading-[0.98] tracking-tight xl:text-7xl"
          order={1}
        >
          Build Your Resume in Minutes
        </Title>
        <Text c="plum.5" className="max-w-[600px] text-lg leading-8">
          We save you time and effort so that you can focus on getting hired
          faster.
        </Text>
      </Stack>

      <Box className="relative mt-8 flex items-end justify-center">
        <Image
          alt="Person working on a laptop"
          className="w-full max-w-[500px] object-contain"
          height={500}
          src="/draw-login.svg"
          width={500}
        />
      </Box>
    </Box>
  );
}
