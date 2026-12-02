/**
 * Gallery manifest. Put image files in /public/assets/gallery/ using the `file`
 * name below (any of .jpg .jpeg .png .webp). Items whose file is missing show a
 * branded placeholder of the same aspect ratio. Add or remove entries freely.
 *
 * `width`/`height` = the real pixel size of your image (used to keep aspect ratio).
 */
export type GalleryItem = {
  file: string;
  title: string;
  caption: string;
  category: "Services" | "Clients" | "Greetings" | "Screenshots";
  width: number;
  height: number;
};

export const gallery: GalleryItem[] = [
  { file: "our-services-flyer", title: "Our Services", caption: "Complete support for your maritime journey", category: "Services", width: 1080, height: 1350 },
  { file: "thank-you-clients", title: "Thank You", caption: "To our valued existing clients", category: "Clients", width: 1080, height: 1350 },
  { file: "our-services-new", title: "Our Services — Updated", caption: "Now including CAS 2.0 and INDOS & Certificate Verification", category: "Services", width: 1080, height: 810 },
  { file: "ganesh-chaturthi", title: "Ganesh Chaturthi Greetings", caption: "Good voyages, brighter tomorrows", category: "Greetings", width: 1080, height: 1080 },
  { file: "screenshot-1", title: "Service screenshot", caption: "Add your service screenshot", category: "Screenshots", width: 1600, height: 1000 },
  { file: "screenshot-2", title: "Service screenshot", caption: "Add your service screenshot", category: "Screenshots", width: 1600, height: 1000 },
];
