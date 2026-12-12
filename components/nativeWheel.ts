// macOS trackpads and mice already scroll with OS inertia, so the wheel stays native there.
// Own module so Parallax can ask without pulling Lenis into the page bundle.
export const nativeWheel = () => navigator.userAgent.includes("Mac");
