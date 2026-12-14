import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import { DISTROS } from "../../distros";

/** The version the build labels the image with: the one in the AcornOS source it is built from. */
const TAG = `acornoci:${DISTROS.find((d) => d.id === "acorn")!.osVersion}`;

export default {
	title: "AcornOCI",
	intro:
		"AcornOCI is the container system: an independent operating system packed as an OCI image that runs inside a container engine such as Docker or Podman, on the kernel of the machine you already have. It holds a shell, busybox, musl and Recipe, and nothing that boots. AcornOCI is not released yet: there is no image to download, and you can build one from source. We built and ran it on 14 December 2026 with Podman.",
	sections: [
		{
			title: "What it is",
			content: [
				{
					type: "text",
					content: rich`AcornOCI starts ${code("/bin/sh")} in a container. It has no kernel of its own, it does not boot, it has no desktop, and no init system is started. Its userland is musl and busybox, built from Alpine Linux APK packages, with the Rust core utilities of AcornOS. Those packages and the base tree are the same ones ${link("AcornOS", "/docs/variants")}, the desktop system, is built from. Apart from those shared parts, each is a system of its own.`,
				},
				{
					type: "text",
					content: rich`There is one root, and no second one to switch to. To change the system you build a new image.`,
				},
			],
		},
		{
			title: "What is in it and what is left out",
			content: [
				{
					type: "text",
					content: rich`The image holds ${code("/bin/sh")}, busybox, the CA certificate bundle, and Recipe with its catalog. Recipe's 1.3 GB compiler image is not in it. It has an ordinary account, ${code("acorn")} (uid 1000, home ${code("/var/home/acorn")}), and a container starts in ${code("/work")} as root.`,
				},
				{
					type: "list",
					items: [
						rich`Left out: the kernel, its modules, firmware and the bootloader files. The host's kernel does that work.`,
						rich`Left out: the programs of a desktop, and everything that manages a second root.`,
						rich`Left out: Recipe's compiler image. Recipes that build from source need it and do not work in the container yet.`,
						rich`Left out: ${code("/etc/hosts")}. The container engine writes it when it starts a container.`,
					],
				},
				{
					type: "text",
					content: rich`The image archive is 125 MB (124,876,288 bytes), built on 14 December 2026. That leaves out the 1.3 GB compiler image.`,
				},
				{
					type: "text",
					content: rich`In ${code("/etc/os-release")} the name is AcornOCI and the ${code("ID")} is ${code("acornos")}. Recipes choose their packages by that ${code("ID")}, and AcornOCI uses the same ones as AcornOS.`,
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
					content: rich`The output is ${code(".artifacts/prepared/acorn/container/acornoci.oci.tar")}, an uncompressed OCI image layout with one layer, for linux/amd64, whose default command is ${code("/bin/sh")}. Beside it, ${code("acornoci.oci.tar.digest")} holds the manifest digest. The archive carries no image name or tag, so you give it one when you load it.`,
				},
				{
					type: "text",
					content: rich`The digest is the SHA-256 of the image's manifest. The manifest names the layer and the configuration by their own hashes, so this one value covers everything in the image. The files in the layer are in sorted order, with a fixed date and numeric owners, so the digest depends only on the contents. Keep the digest with the image when you pass it on, and compare it before you use a copy.`,
				},
			],
		},
		{
			title: "Load and run it",
			content: [
				{
					type: "text",
					content: rich`Standard tools import an OCI archive by its path. With Docker, copy it into the daemon with skopeo, naming it as you do:`,
				},
				{
					type: "code",
					language: "bash",
					content: `skopeo copy oci-archive:acornoci.oci.tar docker-daemon:${TAG}
docker run --rm -it ${TAG}`,
				},
				{
					type: "text",
					content: "With Podman, pull the archive, give the image it created a tag, and run that:",
				},
				{
					type: "code",
					language: "bash",
					content: `podman pull oci-archive:acornoci.oci.tar
podman tag <image id> ${TAG}
podman run --rm -it ${TAG}`,
				},
				{
					type: "text",
					content:
						"The Podman commands ran on 14 December 2026 with Podman 6.1.4, with and without root. We have not tried the Docker commands. They follow how the tool documents OCI archives.",
				},
			],
		},
		{
			title: "Install a program",
			content: [
				{
					type: "text",
					content: rich`Recipe installs ready-made programs in the container. Install them as the account ${code("acorn")}. Start a container that keeps running, with a volume on the home folder, then run Recipe in it:`,
				},
				{
					type: "code",
					language: "bash",
					content: `podman run -d --init --name acornoci \\
  -v acornoci-home:/var/home/acorn ${TAG} sleep infinity
podman exec -u acorn acornoci recipe install bat`,
				},
				{
					type: "text",
					content: rich`Then ${code("podman exec -u acorn acornoci bat")} runs it, and ${code("recipe remove bat")} removes it. The home folder stays when you replace the container, because the volume holds it. This works with Podman with root and without. As the container's root, ${code("recipe --system install jq")} works only when Podman itself runs with root; with rootless Podman it fails, so install as ${code("acorn")} there. In this build, a program installed that way is found in a login shell (${code("sh -l")}), not by a plain ${code("podman exec")}.`,
				},
				{
					type: "text",
					content: rich`Recipes that build from source, such as ${code("go")}, do not work in the container: Recipe refuses them.`,
				},
			],
		},
		{
			title: "Coding agents",
			content: [
				{
					type: "text",
					content: rich`Claude Code, Codex and OpenCode install and start as the account ${code("acorn")} with rootless Podman. We checked this on 14 December 2026 with Claude Code 2.1.323, Codex 0.167.2 and OpenCode 1.19.5, and ran only ${code("--version")} for each; nobody has signed in and done work with one yet. Start a container as ${code("acorn")} with a volume on the home folder, install the agent you use, and run it:`,
				},
				{
					type: "code",
					language: "bash",
					content: `podman run -it -u acorn -v acorn-home:/var/home/acorn ${TAG} sh -l
recipe install codex
codex`,
				},
				{
					type: "text",
					content: rich`The recipes are ${code("claude-code")}, ${code("codex")} and ${code("opencode")}, and the programs are ${code("claude")}, ${code("codex")} and ${code("opencode")}. The volume holds the home folder, so the installed agent is still there in the next container that mounts it: a second container with the same volume still had Codex.`,
				},
			],
		},
		{
			title: "Changing it",
			content: [
				{
					type: "text",
					content: rich`What you change in a running container is gone with that container. For a lasting change, put an image of your own on top of AcornOCI with a Containerfile, or change what the build includes and run the build command again.`,
				},
			],
		},
		{
			title: "What is not proven yet",
			content: [
				{
					type: "text",
					content: rich`We have not tried Docker or Railway. Recipes that build from source do not work in the container: Recipe refuses them. Its compiler image is published and Recipe's download address for it answers, but nothing in the container can use it yet. No registry has the image, so there is nothing to pull by name. AcornOCI is a build you make yourself.`,
				},
				{
					type: "text",
					content: rich`The other systems are described in ${link("Variants", "/docs/variants")}.`,
				},
			],
		},
	],
} satisfies DocsContent;
