import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";

export default {
	title: "AcornOCI",
	intro:
		"AcornOCI is a small base image for any container, and it looks after itself: when its disk fills up, your agent starts, finds the cause and repairs it. It has musl, BusyBox, certificates, Recipe, recmcp and recagent. It is an independent operating system packed as an OCI image, and runs in a container engine such as Podman or Docker on the kernel of the machine you already have.",
	sections: [
		{
			title: "What it is",
			content: [
				{
					type: "text",
					content: rich`Put your own program on it with ${code("FROM ghcr.io/levitateos/acornoci")}. It starts ${code("/bin/sh")} as root in ${code("/")}. It has no kernel of its own, it does not boot, and no init system is started. Its userland is musl and BusyBox, built from Alpine Linux APK packages, the same ones ${link("AcornOS", "/docs/variants")} is built from.`,
				},
				{
					type: "text",
					content:
						"There is one root, and no second one to switch to. To change the system you build a new image.",
				},
			],
		},
		{
			title: "It repairs itself",
			content: [
				{
					type: "text",
					content: rich`The image's entrypoint is ${code("recagent serve --")}. It starts a small watcher and then becomes your command, which keeps process number 1, its signals and its exit status. When a disk of the container is 90% full, the watcher starts the agent program in the container as root. The agent finds what fills the disk, makes room and repairs the cause. Nobody is asked.`,
				},
				{
					type: "list",
					items: [
						rich`The agent is the first of ${code("claude")}, ${code("codex")} and ${code("opencode")} that is installed, with the sign-in or the key that you give the container. Without one the container is an ordinary one.`,
						rich`What was wrong and what the agent changed is in the log of the container: ${code("podman logs")}.`,
						"It starts at most three times in 24 hours, with ten minutes in between, and runs for twenty minutes at most.",
						"When the disk is full of things outside the container, no agent is started.",
						rich`${code("recagent stop")} turns it off, and ${code("recagent resume")} on again.`,
						rich`An image with an entrypoint of its own begins it with ${code("/usr/bin/recagent serve --")}. A container that starts as another account than root runs its command alone.`,
					],
				},
			],
		},
		{
			title: "What is in it",
			content: [
				{
					type: "list",
					items: [
						rich`${code("/bin/sh")} and the BusyBox commands, musl, and the CA certificates with HTTPS for ${code("wget")}.`,
						rich`Recipe, with the recipes shipped in the image as a starting source: ${code("recipe --system install jq")} installs for the whole container, ${code("recipe install jq")} for one account. Your own recipe installs the same way, and one of the same name overrides a shipped one.`,
						rich`${code("recmcp")}, the MCP server: ${code("podman exec -i NAME recmcp")} gives an agent outside the container tools to look after it. It works there as the account ${code("acorn")}.`,
						rich`${code("recagent")}, and ${code("bash")} and ${code("sudo")} for the agents it starts.`,
						rich`The list of its Alpine packages in ${code("/lib/apk/db/installed")}, which vulnerability scanners read.`,
						rich`In ${code("/etc/os-release")} the name is AcornOCI and the ${code("ID")} is ${code("acornos")}: recipes choose their packages by it.`,
					],
				},
			],
		},
		{
			title: "Build it",
			content: [
				{
					type: "text",
					content: rich`Build it from a checkout of the source repository, like the other systems. See ${link("Getting Started", "/docs/getting-started")} for the checkout. The last word of the command names the source it is built from:`,
				},
				{
					type: "code",
					language: "bash",
					content: "cargo xtask build container acorn",
				},
				{
					type: "text",
					content: rich`The output is ${code(".artifacts/prepared/acorn/container/acornoci.oci.tar")}, an OCI image layout with one layer, for linux/amd64. Beside it, ${code("acornoci.oci.tar.digest")} holds the manifest digest. The files in the layer are in sorted order, with a fixed date and numeric owners, so the digest depends only on the contents. The signed release manifest of AcornOS carries the digest of the published image.`,
				},
			],
		},
	],
} satisfies DocsContent;
