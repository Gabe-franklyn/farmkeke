// Generated from Farmkeke-Design-v3/Integration/Artwork.json. Do not edit by hand.
// Every illustrated screen ID: its region on the 430pt reference, and per theme
// the transparent curve layer, the illustration and (status cards) the surface and text scrim.
/* eslint-disable */

export const artworkAssets = {
  "Curves/Dark-1.png": require("../../assets/redesign/curves/Dark-1.png"),
  "Curves/Dark-1b.png": require("../../assets/redesign/curves/Dark-1b.png"),
  "Curves/Dark-2.png": require("../../assets/redesign/curves/Dark-2.png"),
  "Curves/Dark-3.png": require("../../assets/redesign/curves/Dark-3.png"),
  "Curves/Dark-4.png": require("../../assets/redesign/curves/Dark-4.png"),
  "Curves/Dark-5.png": require("../../assets/redesign/curves/Dark-5.png"),
  "Curves/Light-1.png": require("../../assets/redesign/curves/Light-1.png"),
  "Curves/Light-1b.png": require("../../assets/redesign/curves/Light-1b.png"),
  "Curves/Light-2.png": require("../../assets/redesign/curves/Light-2.png"),
  "Curves/Light-3.png": require("../../assets/redesign/curves/Light-3.png"),
  "Curves/Light-4.png": require("../../assets/redesign/curves/Light-4.png"),
  "Curves/Light-5.png": require("../../assets/redesign/curves/Light-5.png"),
  "Illustrations/Basket-Day.webp": require("../../assets/redesign/illustrations/Basket-Day.webp"),
  "Illustrations/Basket-Night.webp": require("../../assets/redesign/illustrations/Basket-Night.webp"),
  "Illustrations/Bounty.webp": require("../../assets/redesign/illustrations/Bounty.webp"),
  "Illustrations/Delivery-bell.webp": require("../../assets/redesign/illustrations/Delivery-bell.webp"),
  "Illustrations/Discover.webp": require("../../assets/redesign/illustrations/Discover.webp"),
  "Illustrations/Empty.webp": require("../../assets/redesign/illustrations/Empty.webp"),
  "Illustrations/Fields-Day.webp": require("../../assets/redesign/illustrations/Fields-Day.webp"),
  "Illustrations/Fields-Night.webp": require("../../assets/redesign/illustrations/Fields-Night.webp"),
  "Illustrations/Letter.webp": require("../../assets/redesign/illustrations/Letter.webp"),
  "Illustrations/Map.webp": require("../../assets/redesign/illustrations/Map.webp"),
  "Illustrations/Parcel.webp": require("../../assets/redesign/illustrations/Parcel.webp"),
  "Illustrations/Seedling.webp": require("../../assets/redesign/illustrations/Seedling.webp"),
  "Illustrations/Time.webp": require("../../assets/redesign/illustrations/Time.webp"),
  "Illustrations/Wallet.webp": require("../../assets/redesign/illustrations/Wallet.webp"),
} as const;

export type ArtworkAsset = keyof typeof artworkAssets;

export type ArtworkLayer = { asset: ArtworkAsset; opacity: number; x: number; y: number; w: number; h: number };
export type ArtworkScrim = { w: number; h: number; stops: [number, string, number][]; dir: Partial<Record<"x1" | "x2" | "y1" | "y2", number>> };
export type ArtworkTheme = { surface: string | null; radius: number; layers: ArtworkLayer[]; scrim: ArtworkScrim | null };
export type ArtworkEntry = { type: "Card" | "State" | "Header" | "Basket"; style: string; region: { x: number; y: number; w: number; h: number }; light: ArtworkTheme; dark: ArtworkTheme };

export const artwork = {
 "100": {
  "type": "State",
  "style": "Field rows",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-1b.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Parcel.webp",
     "opacity": 1,
     "x": 87.5,
     "y": 23.5,
     "w": 255,
     "h": 255
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-1b.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Parcel.webp",
     "opacity": 1,
     "x": 87.5,
     "y": 23.5,
     "w": 255,
     "h": 255
    }
   ],
   "scrim": null
  }
 },
 "101": {
  "type": "State",
  "style": "Rolling hills",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Parcel.webp",
     "opacity": 1,
     "x": 87.5,
     "y": 23.5,
     "w": 255,
     "h": 255
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Parcel.webp",
     "opacity": 1,
     "x": 87.5,
     "y": 23.5,
     "w": 255,
     "h": 255
    }
   ],
   "scrim": null
  }
 },
 "102": {
  "type": "State",
  "style": "Field rows",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-1.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Bounty.webp",
     "opacity": 1,
     "x": 76,
     "y": 6.5,
     "w": 278,
     "h": 278
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Bounty.webp",
     "opacity": 1,
     "x": 76,
     "y": 6.5,
     "w": 278,
     "h": 278
    }
   ],
   "scrim": null
  }
 },
 "104": {
  "type": "State",
  "style": "Nested arches",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Discover.webp",
     "opacity": 1,
     "x": 97.5,
     "y": 33.5,
     "w": 235,
     "h": 235
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Discover.webp",
     "opacity": 1,
     "x": 97.5,
     "y": 33.5,
     "w": 235,
     "h": 235
    }
   ],
   "scrim": null
  }
 },
 "105": {
  "type": "State",
  "style": "Orbits",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-4.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Wallet.webp",
     "opacity": 1,
     "x": 105,
     "y": 41,
     "w": 220,
     "h": 220
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Wallet.webp",
     "opacity": 1,
     "x": 105,
     "y": 41,
     "w": 220,
     "h": 220
    }
   ],
   "scrim": null
  }
 },
 "106": {
  "type": "Card",
  "style": "Field rows",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "107": {
  "type": "Card",
  "style": "Nested arches",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "108": {
  "type": "Card",
  "style": "Flowing waves",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "109": {
  "type": "Card",
  "style": "Orbits",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "110": {
  "type": "Card",
  "style": "Rolling hills",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "111": {
  "type": "Card",
  "style": "Field rows",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "112": {
  "type": "Card",
  "style": "Nested arches",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "113": {
  "type": "Card",
  "style": "Flowing waves",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "115": {
  "type": "State",
  "style": "Rolling hills",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Map.webp",
     "opacity": 1,
     "x": 82,
     "y": 18,
     "w": 266,
     "h": 266
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Map.webp",
     "opacity": 1,
     "x": 82,
     "y": 18,
     "w": 266,
     "h": 266
    }
   ],
   "scrim": null
  }
 },
 "116": {
  "type": "Card",
  "style": "Orbits",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "117": {
  "type": "Card",
  "style": "Field rows",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "006": {
  "type": "Header",
  "style": "Field rows",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 310
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-1.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -120,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -120,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "007": {
  "type": "Header",
  "style": "Nested arches",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 310
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -120,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -120,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "008": {
  "type": "State",
  "style": "Rolling hills",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Seedling.webp",
     "opacity": 1,
     "x": 99,
     "y": 35,
     "w": 232,
     "h": 232
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Seedling.webp",
     "opacity": 1,
     "x": 99,
     "y": 35,
     "w": 232,
     "h": 232
    }
   ],
   "scrim": null
  }
 },
 "009": {
  "type": "Header",
  "style": "Flowing waves",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 310
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-3.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -120,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -120,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "010": {
  "type": "State",
  "style": "Nested arches",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Letter.webp",
     "opacity": 1,
     "x": 106,
     "y": 42,
     "w": 218,
     "h": 218
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Letter.webp",
     "opacity": 1,
     "x": 106,
     "y": 42,
     "w": 218,
     "h": 218
    }
   ],
   "scrim": null
  }
 },
 "011": {
  "type": "Header",
  "style": "Rolling hills",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 292
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "012": {
  "type": "State",
  "style": "Orbits",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-4.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Time.webp",
     "opacity": 1,
     "x": 93.5,
     "y": 29.5,
     "w": 243,
     "h": 243
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Time.webp",
     "opacity": 1,
     "x": 93.5,
     "y": 29.5,
     "w": 243,
     "h": 243
    }
   ],
   "scrim": null
  }
 },
 "013": {
  "type": "State",
  "style": "Flowing waves",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-3.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Seedling.webp",
     "opacity": 1,
     "x": 99,
     "y": 35,
     "w": 232,
     "h": 232
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Seedling.webp",
     "opacity": 1,
     "x": 99,
     "y": 35,
     "w": 232,
     "h": 232
    }
   ],
   "scrim": null
  }
 },
 "017": {
  "type": "Card",
  "style": "Field rows",
  "region": {
   "x": 20,
   "y": 242,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "018": {
  "type": "Basket",
  "style": "Orbits",
  "region": {
   "x": 20,
   "y": 126,
   "w": 390,
   "h": 156
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-4.png",
     "opacity": 1,
     "x": 165,
     "y": -9,
     "w": 227,
     "h": 174
    },
    {
     "asset": "Illustrations/Basket-Day.webp",
     "opacity": 1,
     "x": 226,
     "y": 5,
     "w": 146,
     "h": 146
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 165,
     "y": -9,
     "w": 227,
     "h": 174
    },
    {
     "asset": "Illustrations/Basket-Night.webp",
     "opacity": 1,
     "x": 226,
     "y": 5,
     "w": 146,
     "h": 146
    }
   ],
   "scrim": null
  }
 },
 "022": {
  "type": "Header",
  "style": "Flowing waves",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 309
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-3.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "024": {
  "type": "Basket",
  "style": "Nested arches",
  "region": {
   "x": 20,
   "y": 132,
   "w": 390,
   "h": 166
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 165,
     "y": -4,
     "w": 227,
     "h": 174
    },
    {
     "asset": "Illustrations/Basket-Day.webp",
     "opacity": 1,
     "x": 221,
     "y": 5,
     "w": 156,
     "h": 156
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 165,
     "y": -4,
     "w": 227,
     "h": 174
    },
    {
     "asset": "Illustrations/Basket-Night.webp",
     "opacity": 1,
     "x": 221,
     "y": 5,
     "w": 156,
     "h": 156
    }
   ],
   "scrim": null
  }
 },
 "030": {
  "type": "Card",
  "style": "Rolling hills",
  "region": {
   "x": 20,
   "y": 193,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "031": {
  "type": "Card",
  "style": "Flowing waves",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "035": {
  "type": "Header",
  "style": "Orbits",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 292
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-4.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "036": {
  "type": "Card",
  "style": "Nested arches",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "037": {
  "type": "State",
  "style": "Field rows",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-1.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Wallet.webp",
     "opacity": 1,
     "x": 105,
     "y": 41,
     "w": 220,
     "h": 220
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Wallet.webp",
     "opacity": 1,
     "x": 105,
     "y": 41,
     "w": 220,
     "h": 220
    }
   ],
   "scrim": null
  }
 },
 "039": {
  "type": "Header",
  "style": "Nested arches",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 292
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "042": {
  "type": "Basket",
  "style": "Rolling hills",
  "region": {
   "x": 20,
   "y": 132,
   "w": 390,
   "h": 166
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 165,
     "y": -4,
     "w": 227,
     "h": 174
    },
    {
     "asset": "Illustrations/Basket-Day.webp",
     "opacity": 1,
     "x": 221,
     "y": 5,
     "w": 156,
     "h": 156
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 165,
     "y": -4,
     "w": 227,
     "h": 174
    },
    {
     "asset": "Illustrations/Basket-Night.webp",
     "opacity": 1,
     "x": 221,
     "y": 5,
     "w": 156,
     "h": 156
    }
   ],
   "scrim": null
  }
 },
 "048": {
  "type": "State",
  "style": "Nested arches",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Seedling.webp",
     "opacity": 1,
     "x": 99,
     "y": 35,
     "w": 232,
     "h": 232
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Seedling.webp",
     "opacity": 1,
     "x": 99,
     "y": 35,
     "w": 232,
     "h": 232
    }
   ],
   "scrim": null
  }
 },
 "049": {
  "type": "Header",
  "style": "Orbits",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 292
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-4.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "052": {
  "type": "Header",
  "style": "Field rows",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 309
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-1.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "053": {
  "type": "Header",
  "style": "Rolling hills",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 309
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "063": {
  "type": "Card",
  "style": "Flowing waves",
  "region": {
   "x": 20,
   "y": 336,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "065": {
  "type": "Header",
  "style": "Nested arches",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 309
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "066": {
  "type": "State",
  "style": "Rolling hills",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Time.webp",
     "opacity": 1,
     "x": 93.5,
     "y": 29.5,
     "w": 243,
     "h": 243
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Time.webp",
     "opacity": 1,
     "x": 93.5,
     "y": 29.5,
     "w": 243,
     "h": 243
    }
   ],
   "scrim": null
  }
 },
 "067": {
  "type": "Card",
  "style": "Orbits",
  "region": {
   "x": 20,
   "y": 151,
   "w": 390,
   "h": 170
  },
  "light": {
   "surface": "#123529",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 54,
     "y": -29,
     "w": 322,
     "h": 247.1163
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.96,
     "x": 98,
     "y": -122,
     "w": 292,
     "h": 292
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 170.0,
    "stops": [
     [
      0.0,
      "#0C291F",
      0.98
     ],
     [
      0.43,
      "#0C291F",
      0.98
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#0C291F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#123529",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 54,
     "y": -29,
     "w": 322,
     "h": 247.1163
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.96,
     "x": 98,
     "y": -122,
     "w": 292,
     "h": 292
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 170.0,
    "stops": [
     [
      0.0,
      "#0C291F",
      0.98
     ],
     [
      0.43,
      "#0C291F",
      0.98
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#0C291F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "070": {
  "type": "State",
  "style": "Flowing waves",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-3.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Wallet.webp",
     "opacity": 1,
     "x": 105,
     "y": 41,
     "w": 220,
     "h": 220
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Wallet.webp",
     "opacity": 1,
     "x": 105,
     "y": 41,
     "w": 220,
     "h": 220
    }
   ],
   "scrim": null
  }
 },
 "072": {
  "type": "Card",
  "style": "Field rows",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "074": {
  "type": "Card",
  "style": "Nested arches",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "075": {
  "type": "Card",
  "style": "Orbits",
  "region": {
   "x": 20,
   "y": 223,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "082": {
  "type": "Header",
  "style": "Flowing waves",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 292
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-3.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "084": {
  "type": "State",
  "style": "Nested arches",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Time.webp",
     "opacity": 1,
     "x": 93.5,
     "y": 29.5,
     "w": 243,
     "h": 243
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Time.webp",
     "opacity": 1,
     "x": 93.5,
     "y": 29.5,
     "w": 243,
     "h": 243
    }
   ],
   "scrim": null
  }
 },
 "086": {
  "type": "Header",
  "style": "Field rows",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 309
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-1.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -121,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "090": {
  "type": "Header",
  "style": "Rolling hills",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 292
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "091": {
  "type": "Header",
  "style": "Orbits",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 292
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-4.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 191,
     "y": 56,
     "w": 282,
     "h": 216.4186
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -138,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "093": {
  "type": "Card",
  "style": "Nested arches",
  "region": {
   "x": 20,
   "y": 193,
   "w": 390,
   "h": 126
  },
  "light": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#142F24",
   "radius": 25,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 141,
     "y": -23,
     "w": 235,
     "h": 180.3488
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.54,
     "x": 185,
     "y": -79,
     "w": 205,
     "h": 205
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 126.0,
    "stops": [
     [
      0.0,
      "#10271F",
      1.0
     ],
     [
      0.465,
      "#10271F",
      1.0
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#10271F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "094": {
  "type": "State",
  "style": "Rolling hills",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Wallet.webp",
     "opacity": 1,
     "x": 105,
     "y": 41,
     "w": 220,
     "h": 220
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-5.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Wallet.webp",
     "opacity": 1,
     "x": 105,
     "y": 41,
     "w": 220,
     "h": 220
    }
   ],
   "scrim": null
  }
 },
 "095": {
  "type": "Card",
  "style": "Flowing waves",
  "region": {
   "x": 20,
   "y": 132,
   "w": 390,
   "h": 165
  },
  "light": {
   "surface": "#173526",
   "radius": 23,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 54,
     "y": -29,
     "w": 322,
     "h": 247.1163
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.96,
     "x": 98,
     "y": -127,
     "w": 292,
     "h": 292
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 165.0,
    "stops": [
     [
      0.0,
      "#0D281F",
      0.97
     ],
     [
      0.465,
      "#0D281F",
      0.97
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#0D281F",
      0.0
     ]
    ],
    "dir": {}
   }
  },
  "dark": {
   "surface": "#173526",
   "radius": 23,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 54,
     "y": -29,
     "w": 322,
     "h": 247.1163
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 0.96,
     "x": 98,
     "y": -127,
     "w": 292,
     "h": 292
    }
   ],
   "scrim": {
    "w": 390.0,
    "h": 165.0,
    "stops": [
     [
      0.0,
      "#0D281F",
      0.97
     ],
     [
      0.465,
      "#0D281F",
      0.97
     ],
     [
      0.67,
      "#10271F",
      0.43
     ],
     [
      1.0,
      "#0D281F",
      0.0
     ]
    ],
    "dir": {}
   }
  }
 },
 "096": {
  "type": "State",
  "style": "Orbits",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-4.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Discover.webp",
     "opacity": 1,
     "x": 97.5,
     "y": 33.5,
     "w": 235,
     "h": 235
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Discover.webp",
     "opacity": 1,
     "x": 97.5,
     "y": 33.5,
     "w": 235,
     "h": 235
    }
   ],
   "scrim": null
  }
 },
 "097": {
  "type": "Basket",
  "style": "Field rows",
  "region": {
   "x": 20,
   "y": 126,
   "w": 390,
   "h": 206
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-1.png",
     "opacity": 1,
     "x": 165,
     "y": 16,
     "w": 227,
     "h": 174
    },
    {
     "asset": "Illustrations/Basket-Day.webp",
     "opacity": 1,
     "x": 216,
     "y": 20,
     "w": 166,
     "h": 166
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-1.png",
     "opacity": 1,
     "x": 165,
     "y": 16,
     "w": 227,
     "h": 174
    },
    {
     "asset": "Illustrations/Basket-Night.webp",
     "opacity": 1,
     "x": 216,
     "y": 20,
     "w": 166,
     "h": 166
    }
   ],
   "scrim": null
  }
 },
 "099": {
  "type": "State",
  "style": "Flowing waves",
  "region": {
   "x": 0,
   "y": 130,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-3.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Empty.webp",
     "opacity": 1,
     "x": 95,
     "y": 31,
     "w": 240,
     "h": 240
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Empty.webp",
     "opacity": 1,
     "x": 95,
     "y": 31,
     "w": 240,
     "h": 240
    }
   ],
   "scrim": null
  }
 },
 "003": {
  "type": "State",
  "style": "Orbits",
  "region": {
   "x": 0,
   "y": 112,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-4.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Map.webp",
     "opacity": 1,
     "x": 80,
     "y": 12,
     "w": 270,
     "h": 270
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-4.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Map.webp",
     "opacity": 1,
     "x": 80,
     "y": 12,
     "w": 270,
     "h": 270
    }
   ],
   "scrim": null
  }
 },
 "004": {
  "type": "Header",
  "style": "Flowing waves",
  "region": {
   "x": 0,
   "y": 0,
   "w": 430,
   "h": 286
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-3.png",
     "opacity": 1,
     "x": 182,
     "y": 57,
     "w": 282,
     "h": 216.41860465116278
    },
    {
     "asset": "Illustrations/Fields-Day.webp",
     "opacity": 1,
     "x": 0,
     "y": -128,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-3.png",
     "opacity": 1,
     "x": 182,
     "y": 57,
     "w": 282,
     "h": 216.41860465116278
    },
    {
     "asset": "Illustrations/Fields-Night.webp",
     "opacity": 1,
     "x": 0,
     "y": -128,
     "w": 430,
     "h": 430
    }
   ],
   "scrim": null
  }
 },
 "005": {
  "type": "State",
  "style": "Nested arches",
  "region": {
   "x": 0,
   "y": 112,
   "w": 430,
   "h": 330
  },
  "light": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Light-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Delivery-bell.webp",
     "opacity": 1,
     "x": 102,
     "y": 28,
     "w": 226,
     "h": 226
    }
   ],
   "scrim": null
  },
  "dark": {
   "surface": null,
   "radius": 0,
   "layers": [
    {
     "asset": "Curves/Dark-2.png",
     "opacity": 1,
     "x": 0,
     "y": 0,
     "w": 430,
     "h": 330
    },
    {
     "asset": "Illustrations/Delivery-bell.webp",
     "opacity": 1,
     "x": 102,
     "y": 28,
     "w": 226,
     "h": 226
    }
   ],
   "scrim": null
  }
 }
} as unknown as Record<ArtworkId, ArtworkEntry>;

export type ArtworkId = "003" | "004" | "005" | "006" | "007" | "008" | "009" | "010" | "011" | "012" | "013" | "017" | "018" | "022" | "024" | "030" | "031" | "035" | "036" | "037" | "039" | "042" | "048" | "049" | "052" | "053" | "063" | "065" | "066" | "067" | "070" | "072" | "074" | "075" | "082" | "084" | "086" | "090" | "091" | "093" | "094" | "095" | "096" | "097" | "099" | "100" | "101" | "102" | "104" | "105" | "106" | "107" | "108" | "109" | "110" | "111" | "112" | "113" | "115" | "116" | "117";
