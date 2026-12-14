import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import { DISTROS } from "../../distros";
import { desktopOn, INIT_NAME, KERNEL_LINE_NAME } from "../../pages";

/** What the generated DISTROS records do not carry: each system's goal, base and userland. */
const VARIANT_TEXT = {
	acorn: {
		goal: "A small, strict desktop system: the fewest parts that do the job",
		base: "Alpine 3.25 APK packages",
		userland: "busybox",
	},
	levitate: {
		goal: "Daily-driver workstation, maximum compatibility",
		base: "Fedora 45 RPM packages, signed and locked",
		userland: "GNU",
	},
	ember: {
		goal: "Headless server: ssh in, run services, no desktop at all",
		base: "Rocky Linux 10 RPM packages, signed and locked",
		userland: "GNU",
	},
} as const;

export default {
	title: "Variants",
	intro:
		"LevitateOS, AcornOS and EmberOS are three independent operating systems built by one pipeline. They share the Recipe engine, the build pipeline and the install tools, but differ in the packages their userland is built from, libc, init, administrator tool, desktop and kernel line. None of them is based on the distribution it takes packages from: Fedora, Alpine and Rocky Linux supply parts only. AcornOS comes in two forms, a desktop and a container, so the table below has four rows for three systems.",
	sections: [
		{
			title: "The systems and their forms",
			content: [
				{
					type: "table",
					headers: ["System", "Goal", "Userland built from", "Stack", "Admin", "Desktop", "Kernel"],
					rows: [
						...DISTROS.map((distro) => [
							distro.id === "acorn" ? `${distro.osName} desktop` : distro.osName,
							VARIANT_TEXT[distro.id].goal,
							VARIANT_TEXT[distro.id].base,
							`${distro.profile.libc} / ${INIT_NAME[distro.profile.init]} / ${VARIANT_TEXT[distro.id].userland}`,
							distro.profile.privilege,
							desktopOn(distro.profile.desktop),
							`${distro.kernel.version} (${KERNEL_LINE_NAME[distro.profile.kernel_line]})`,
						]),
						[
							"AcornOS container",
							"AcornOS inside a container engine, from the same packages as the desktop",
							VARIANT_TEXT.acorn.base,
							"musl / no init is started / busybox",
							"n/a",
							"None (/bin/sh)",
							"The host's kernel",
						],
					],
				},
				{
					type: "text",
					content:
						"The versions in the table are those of the current source. The notes of each release list what that release shipped.",
				},
				{
					type: "note",
					variant: "info",
					content: rich`LevitateOS, AcornOS desktop and EmberOS use A/B by default. ${code("recab")} manages the two roots: the booted root is locked and system changes are made in the other root; settings in ${code("/etc")} are writable and shared by both roots. Mutable mode is an explicit opt-in. The AcornOS container has a single root and no ${code("recab")}: you change it by building a new image. See ${link("A/B Roots", "/docs/atomic-updates")}.`,
				},
			],
		},
		{
			title: "One Pipeline",
			content: [
				{
					type: "text",
					content: rich`${code("distro-builder")} builds each system from its own contract, ${code("distro/variants/<distro>/distro.toml")} (with the kernel configuration ${code("kconfig")} and the release hooks beside it): what each system declares for sources, products and the live system. The install screen is the same on every ISO (distro/contract/src/install_ux.rs); the AcornOS container is built from the same base tree but has no install screen. Recipes own the package facts; the builder owns orchestration and output locations. EmberOS is the headless server system: no desktop environment, no login screen and no graphical applications; its default software set is the server groups (network, firewall, manuals, filesystems), installed through Recipe like the default set of the other systems. See ${link("EmberOS", "/docs/emberos")} and ${link("AcornOS container", "/docs/acornos-container")}.`,
				},
			],
		},
		{
			title: "Where to start",
			content: [
				{
					type: "list",
					items: [
						rich`Install: ${link("Getting Started", "/docs/getting-started")}`,
						rich`Packages: ${link("recipe CLI Reference", "/docs/cli-reference")}`,
						rich`A/B roots: ${link("A/B Roots", "/docs/atomic-updates")}`,
						rich`Build and test: ${code("cargo xtask --help")}, and ${code("architecture.md")} (repo root) for where each fact lives`,
						rich`Server: ${link("EmberOS", "/docs/emberos")}`,
						rich`Container: ${link("AcornOS container", "/docs/acornos-container")}`,
					],
				},
			],
		},
	],
} satisfies DocsContent;
