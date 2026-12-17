import { distroPage } from "../../types";
import { rich, bold, code, link } from "../../rich-text";
import { AB_LAYOUT, HARDWARE, ISO_SYSTEMS, PAGE_TITLES, pageLink, ramFor } from "../../pages";

export default distroPage((d) => ({
	title: PAGE_TITLES["getting-started"],
	intro: `Put ${d.osName} on a USB drive, so you can install it and hand the ${d.profile.desktop === "none" ? "server" : "computer"} to your AI.`,
	sections: [
		{
			title: "Requirements",
			content: [
				{
					type: "list",
					items: [
						rich`${bold("CPU:")} ${HARDWARE.cpu}`,
						rich`${bold("RAM:")} ${ramFor(d.profile)}`,
						rich`${bold("Storage:")} ${HARDWARE.disk}. The default A/B layout uses ${AB_LAYOUT.efi} for EFI and ${AB_LAYOUT.root} for each root (down to ${AB_LAYOUT.minRoot} on a small disk), and gives the rest, at least ${AB_LAYOUT.minState}, to ${code("/var")}`,
						rich`${bold("Boot:")} UEFI. ${d.osName}'s boot files are unsigned, so Secure Boot must be disabled`,
					],
				},
				{
					type: "note",
					variant: "info",
					content: rich`${bold("A/B by default:")} the system lives in two roots, A and B. The booted root is locked; changes are made in the other root, and if it does not finish starting the machine starts the previous root again. ${bold("Mutable mode")}, one root changed in place, is an explicit opt-in with no A/B. recab is installed on it, but its A/B commands and services do not run. See ${link("A/B Roots", "/docs/atomic-updates")}.`,
				},
			],
		},
		{
			title: "Get the ISO",
			content: [
				{
					type: "text",
					content: rich`${d.osName} is an x86_64 live ISO that boots into the install environment. The ${link("Download", "/download")} page has the released version, its checksum and its known limits, or you can build the ISO from the public source, in a checkout of the repository:`,
				},
				{
					type: "code",
					language: "bash",
					content: `cargo xtask setup
cargo xtask build kernel <distro> --prebuilt
cargo xtask build release <distro>`,
				},
				{
					type: "text",
					content: rich`Use the system's id as <distro> (${ISO_SYSTEMS.map((distro) => distro.id)
						.join(", ")
						.replace(
							/, ([^,]*)$/,
							" or $1",
						)}). The last command prints the path of the ISO it built; ${code("cargo xtask --help")} lists every build. A release publishes a ${code(`${d.isoFile}.sha512`)} checksum beside the ISO, checked with ${code("sha512sum -c")}.`,
				},
			],
		},
		{
			title: "Creating Bootable Media",
			content: [],
		},
		{
			title: "USB Drive (Linux/macOS)",
			level: 3,
			content: [
				{
					type: "code",
					language: "bash",
					content: `# Find your USB device (usually /dev/sdX or /dev/diskX)
lsblk  # Linux
diskutil list  # macOS

# Write the ISO (CAUTION: this erases the drive)
sudo dd if=${d.isoFile} of=/dev/sdX bs=4M status=progress oflag=sync`,
				},
			],
		},
		{
			title: "USB Drive (Windows)",
			level: 3,
			content: [
				{
					type: "text",
					content: rich`Use ${link("Rufus", "https://rufus.ie")} with DD image mode.`,
				},
			],
		},
		{
			title: "Virtual Machine (QEMU)",
			level: 3,
			content: [
				{
					type: "code",
					language: "bash",
					content: `# Create a ${HARDWARE.disk} virtual disk
qemu-img create -f qcow2 disk.qcow2 ${HARDWARE.disk.replace(" GB", "G")}

# Boot the installer (the OVMF firmware path varies by distribution)
qemu-system-x86_64 \\
  -m ${HARDWARE.qemuRam} \\
  -smp 2 \\
  -enable-kvm \\
  -cpu host \\
  -bios /usr/share/ovmf/OVMF.fd \\
  -cdrom ${d.isoFile} \\
  -drive file=disk.qcow2,format=qcow2,if=none,id=disk0 \\
  -device nvme,drive=disk0,serial=disk0 \\
  -boot d`,
				},
			],
		},
		{
			title: "Next Steps",
			content: [
				{
					type: "text",
					content: rich`Boot from the ISO to enter the live environment, then follow the ${pageLink("installation")} guide to install ${d.osName}.`,
				},
			],
		},
	],
}));
