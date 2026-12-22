export default function ScreenshotPreview({ project }) {
  return (
    <div className="brw-scroll-shot" tabIndex={0} aria-label={`${project.name} scrollable website preview`}>
      <img
        src={project.desktopScreenshot}
        alt={`${project.name} website preview`}
        className="brw-shot-img"
        loading="lazy"
      />
    </div>
  );
}
