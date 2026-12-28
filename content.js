/* ------------------------------------------------------------------
   MADXSCORP: ALL YOUR WORDS AND PICTURES LIVE IN THIS FILE.

   Easier: open the site, press "Edit site" and change things there.

   To add a project by hand:
   1. Put your pictures in the "work" folder (jpg, png or webp).
   2. Copy one { ... } block below and change it.
   3. Delete the line  sample: true  once the project is really yours.
   The words after each picture are its name tag. Pictures in  moodboard: [ ... ]  come after the images.
   The first picture is the one people see in the scrolling stack.
------------------------------------------------------------------- */
window.CONTENT = {

  site: "MADXSCORP",                    // the name in the menu and the browser tab
  line: "Mridula, known as Maddy. Fashion, styling and experimental makeup.",

  projects: [
    {
      id: "pigment", title: "Pigment study", type: "Makeup",
      year: "", role: "", medium: "Lip colour, pressed pigment", sample: true,
      text: "Placeholder project. Write the idea behind the work, and what you made with your own hands.",
      images: [
        ["work/pigment-1.jpg", "Swatches on paper"],
        ["work/pigment-2.jpg", "Red, dragged once"],
        ["work/pigment-3.jpg", "Loose pigment"],
        ["work/pigment-4.jpg", "Red cloth"]
      ]
    },
    {
      id: "sheer", title: "Sheer layers", type: "Garments",
      year: "", role: "", medium: "Sheer fabric, back light", sample: true,
      text: "Placeholder project. Write the idea behind the work, and what you made with your own hands.",
      images: [
        ["work/sheer-1.jpg", "Form behind sheers"],
        ["work/sheer-2.jpg", "Curtain test"],
        ["work/sheer-3.jpg", "Layers, back lit"],
        ["work/sheer-4.jpg", "Fabric close-up"]
      ]
    },
    {
      id: "drape", title: "Draped form", type: "Garments",
      year: "", role: "", medium: "Cotton, dress form", sample: true,
      text: "Placeholder project. Write the idea behind the work, and what you made with your own hands.",
      images: [
        ["work/drape-3.jpg", "On the form"],
        ["work/drape-2.jpg", "Fold detail"],
        ["work/drape-1.jpg", "Drape"],
        ["work/drape-4.jpg", "Toile"]
      ]
    },
    {
      id: "pleat", title: "Pleat test", type: "Garments",
      year: "", role: "", medium: "Pleated cloth, pattern paper", sample: true,
      text: "Placeholder project. Write the idea behind the work, and what you made with your own hands.",
      images: [
        ["work/pleat-4.jpg", "Bodice pattern"],
        ["work/pleat-1.jpg", "Beige pleats"],
        ["work/pleat-2.jpg", "Fine pleats"],
        ["work/pleat-3.jpg", "Black pleats"]
      ]
    },
    {
      id: "sequin", title: "Sequin skin", type: "Garments",
      year: "", role: "", medium: "Sequins, satin", sample: true,
      text: "Placeholder project. Write the idea behind the work, and what you made with your own hands.",
      images: [
        ["work/sequin-3.jpg", "Large sequins"],
        ["work/sequin-2.jpg", "Sequins, wide"],
        ["work/sequin-1.jpg", "Small sequins"],
        ["work/sequin-4.jpg", "Black satin"]
      ]
    },
    {
      id: "seam", title: "Raw seams", type: "Garments",
      year: "", role: "", medium: "Hand stitching, twill", sample: true,
      text: "Placeholder project. Write the idea behind the work, and what you made with your own hands.",
      images: [
        ["work/seam-2.jpg", "Red panel"],
        ["work/seam-1.jpg", "Visible stitches"],
        ["work/seam-3.jpg", "Weave"],
        ["work/seam-4.jpg", "Black cloth"]
      ]
    },
    {
      id: "powder", title: "Powder burst", type: "Makeup",
      year: "", role: "", medium: "Loose powder", sample: true,
      text: "Placeholder project. Write the idea behind the work, and what you made with your own hands.",
      images: [
        ["work/powder-1.jpg", "Powder, thrown"],
        ["work/powder-2.jpg", "Beige burst"],
        ["work/powder-4.jpg", "Swatches"]
      ]
    }
  ],

  about: {
    title: "Mridula",
    names: [
      ["My name", "Mridula"],
      ["People call me", "Maddy"],
      ["On social media", "MADXSCORP"]
    ],
    bio: "I'm a fashion student working across styling, garments and experimental makeup. I'm looking for work and internships in the fashion industry.",
    portrait: "",                       // for example "work/me.jpg"
    aesthetic: "Raw concrete and one hard light. Black first, beige second. Worn, printed texture over clean shapes, with smoke around the edges and white spray paint over everything."
  },

  fashion: [
    "Draping and garment construction",
    "Pattern paper and toiles",
    "Styling for shoots",
    "Hand stitching and surface work"
  ],

  makeup: [
    "Experimental makeup looks",
    "Loose and pressed pigment",
    "Colour studies on skin",
    "Makeup for editorial styling"
  ],

  cv: {
    pdf: "",                            // your CV file, for example "work/Mridula-CV.pdf" (a JPG or PNG works too)
    typed: true,                        // false hides the typed entries below, so only your file shows
    sample: true,                       // delete this line when the CV is really yours
    sections: [
      ["Education", [
        ["Your fashion course", "Years", "College name, city"]
      ]],
      ["Experience", [
        ["Internship or project", "Months, year", "Brand or studio. What you did there."],
        ["Shoot, show or collaboration", "Year", "Your role and what came out of it."]
      ]],
      ["Skills", [
        ["Fashion", "", "Draping, pattern making, sewing, styling"],
        ["Makeup", "", "Experimental and editorial looks"],
        ["Software", "", "Add the programs you use"]
      ]]
    ]
  },

  contact: {
    title: "Work with me",
    text: "Open to internships, brand work and collaborations in fashion and makeup.",
    // [label, what people see, link]. For email use a link like "mailto:you@mail.com"
    links: [
      ["Email", "Add your email", ""],
      ["Instagram", "MADXSCORP", ""]
    ]
  }
};
