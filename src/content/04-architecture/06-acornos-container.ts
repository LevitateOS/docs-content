import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import { DISTROS } from "../../distros";

/** The build labels the image with the AcornOS version in source. */
const TAG = `acornos:${DISTROS.find((d) => d.id === "acorn")!.osVersion}`;

export default {
	title: "AcornOS container",
	intro:
		"The AcornOS container is the second form of AcornOS. It is the same system as the desktop form, packaged as an OCI image archive that runs inside a container engine such as Docker or Podman, with no kernel, no boot and no desktop. It is built from source today: there is no published image.",
	sections: [
		{
			title: "What it is",
			content: [
				{
					type: "text",
					content: rich`AcornOS is one system in two forms. The desktop form is a live UEFI ISO that installs to a disk and runs LXQt. The container form is an image that starts ${code("/bin/sh")} in a container the host's kernel provides. Both come from the same Alpine Linux APK packages and the same base tree, with musl and busybox. No init system is started in the container.`,
				},
				{
					type: "text",
					content: rich`The container has a single root and no A/B. There is no ${code("recab")} and no second root to switch to. To change the system you build a new image.`,
				},
			],
		},
		{
			title: "What is in it and what is left out",
			content: [
				{
					type: "text",
					content: rich`The image is the base tree the ISO installs, filtered when it is prepared. It keeps ${code("/bin/sh")}, busybox, the CA certificate bundle, and Recipe with its catalog.`,
				},
				{
					type: "list",
					items: [
						rich`Removed: ${code("recab")} and all of its A/B state, the desktop programs, kernel modules, firmware and the bootloader files.`,
						rich`Removed: ${code("/etc/hosts")}. Recipe supplies it to each run, and an image must not contain it.`,
					],
				},
				{
					type: "text",
					content: rich`The image built on 13 December 2026 is 1.4 GB. Of that, 1.3 GB is the compiler image Recipe builds software with. The rest is the system itself.`,
				},
			],
		},
		{
			title: "Build it",
			content: [
				{
					type: "text",
					content: rich`Build it from a checkout, like the ISOs. See ${link("Getting Started", "/docs/getting-started")} for the checkout.`,
				},
				{
					type: "code",
					language: "bash",
					content: "cargo xtask build container acorn",
				},
				{
					type: "text",
					content: rich`The output is ${code(".artifacts/prepared/acorn/container/acornos-container.oci.tar")}, an uncompressed OCI image layout with one layer, for linux/amd64, whose default command is ${code("/bin/sh")}. Beside it, ${code("acornos-container.oci.tar.digest")} holds the manifest digest. The archive carries no image name or tag, so you give it one when you load it.`,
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
					content: `skopeo copy oci-archive:acornos-container.oci.tar docker-daemon:${TAG}
docker run --rm -it ${TAG}`,
				},
				{
					type: "text",
					content: "With Podman, pull the archive, give the image it created a tag, and run that:",
				},
				{
					type: "code",
					language: "bash",
					content: `podman pull oci-archive:acornos-container.oci.tar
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
					content: rich`Rebuild the image to change the system: change what the build includes and run the build command again. The container has no A/B roots. For a system that changes in place with A/B roots, use the ${link("desktop form of AcornOS", "/docs/variants")} or one of the other systems.`,
				},
			],
		},
		{
			title: "What is not proven yet",
			content: [
				{
					type: "text",
					content: rich`We have never run this image under Docker or Podman. Recipe builds, which need Ginux, have also not been tested inside a container. No image is published to a registry, so there is nothing to pull by name. Until those are tested, treat the container as a build you make yourself and check for yourself.`,
				},
				{
					type: "text",
					content: rich`The other systems are described in ${link("Variants", "/docs/variants")}, and the server system in ${link("EmberOS", "/docs/emberos")}.`,
				},
			],
		},
	],
} satisfies DocsContent;
