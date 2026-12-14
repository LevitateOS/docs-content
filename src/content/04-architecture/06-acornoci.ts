import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import { DISTROS } from "../../distros";

/** The version the build labels the image with: the one in the AcornOS source it is built from. */
const TAG = `acornoci:${DISTROS.find((d) => d.id === "acorn")!.osVersion}`;

export default {
	title: "AcornOCI",
	intro:
		"AcornOCI is the container system: an independent operating system packed as an OCI image that runs inside a container engine such as Docker or Podman, on the kernel of the machine you already have. It holds a shell, busybox, musl and Recipe, and nothing that boots. AcornOCI is not released yet: there is no image to download, and you can build one from source.",
	sections: [
		{
			title: "What it is",
			content: [
				{
					type: "text",
					content: rich`AcornOCI starts ${code("/bin/sh")} in a container. It has no kernel of its own, it does not boot, it has no desktop, and no init system is started. Its userland is musl and busybox, built from Alpine Linux APK packages. Those packages and the base tree are the same ones ${link("AcornOS", "/docs/variants")}, the desktop system, is built from. Apart from those shared parts, each is a system of its own.`,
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
					content: rich`The image holds ${code("/bin/sh")}, busybox, the CA certificate bundle, and Recipe with its catalog. Recipe's 1.3 GB compiler image is not in it.`,
				},
				{
					type: "list",
					items: [
						rich`Left out: the kernel, its modules, firmware and the bootloader files. The host's kernel does that work.`,
						rich`Left out: the programs of a desktop, and everything that manages a second root.`,
						rich`Left out: Recipe's compiler image. Recipe downloads it the first time a recipe needs it. We have not tested that download, or builds, inside a container.`,
						rich`Left out: ${code("/etc/hosts")}. The container engine writes it when it starts a container.`,
					],
				},
				{
					type: "text",
					content: rich`The image is about 140 MB. That is calculated from the image built on 13 December 2026 (1.4 GB), minus the 1.3 GB compiler image. We have not built an image without it yet.`,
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
						"We have not tested these commands yet. Both follow how the tools document OCI archives.",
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
					content: rich`We have never run this image under Docker or Podman. Recipe builds software inside Ginux, and we have not tested that inside a container. No registry has the image, so there is nothing to pull by name. Until those are tested, treat AcornOCI as a build you make yourself and check for yourself.`,
				},
				{
					type: "text",
					content: rich`The other systems are described in ${link("Variants", "/docs/variants")}.`,
				},
			],
		},
	],
} satisfies DocsContent;
