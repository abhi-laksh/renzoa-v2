import { Center, Loader, Overlay, Stack, Text } from "@mantine/core";

export function LoadingOverlay({
  visible = false,
  label = "Loading foundation state",
}: {
  visible?: boolean;
  label?: string;
}) {
  if (!visible) {
    return null;
  }

  return (
    <Overlay backgroundOpacity={0.55} blur={2}>
      <Center h="100%">
        <Stack align="center" gap="sm">
          <Loader color="brand" />
          <Text c="white" fw={600}>
            {label}
          </Text>
        </Stack>
      </Center>
    </Overlay>
  );
}
