// Sample catalogue. Prices are retail prices in AED. Keep each id unique.
// An optional variant has its own finish, swatch and image, plus extra gallery views.
window.CATEGORIES = [
  {name:"Controllers", image:"xbox-blue"},
  {name:"Consoles", image:"ps5"},
  {name:"Chargers", image:"nano65"},
  {name:"Power banks", image:"nexode"},
  {name:"Audio", image:"studio"},
  {name:"Accessories", image:"mouse"}
];

window.PRODUCTS = [
  {
    id:"dualsense", brand:"Sony", category:"Controllers", name:"DualSense™ Wireless Controller", price:249,
    description:"Feel the tension of a bowstring or the rumble of a gravel track with adaptive triggers and haptic feedback in supported PS5 games.",
    specs:["PS5 & PC","Wireless","USB-C"], tags:"playstation 5 ps 5 ps5 joystick gamepad bluetooth gaming dual sense",
    variants:[
      {name:"White",hex:"#f1f1f2",image:"dualsense",gallery:["dualsense-angle","dualsense-back"]},
      {name:"Midnight Black",hex:"#21212a",image:"dualsense-black",gallery:["midnight"]},
      {name:"Cobalt Blue",hex:"#2433d0",image:"dualsense-blue",gallery:["cobalt"]},
      {name:"Volcanic Red",hex:"#dd1631",image:"volcanic-front",gallery:["volcanic","volcanic-detail"]},
      {name:"Sterling Silver",hex:"#bbc1cf",image:"sterling-front",gallery:["sterling"]}
    ]
  },
  {
    id:"nano65", brand:"Anker", category:"Chargers", name:"735 Nano II 65W Charger", price:149,
    description:"Charge a laptop, phone and earbuds from a single wall outlet. Two USB-C ports and one USB-A port share 65W of power.",
    specs:["65W GaN","3 ports","UK plug"], tags:"charging wall adapter wired usb c type c laptop phone fast multiport"
  },
  {
    id:"studio", brand:"Beats", category:"Audio", name:"Studio Pro Headphones", price:899,
    description:"Over-ear headphones with active noise cancellation for focused listening. Switch to Transparency mode to hear your surroundings.",
    specs:["Wireless","Noise cancelling","USB-C"], tags:"bluetooth headset headphones over ear apple anc studio pro", variants:[
      {name:"Black",hex:"#242323",image:"studio",gallery:["studio-side","studio-travel"]},
      {name:"Sandstone",hex:"#d8caba",image:"studio-sandstone"},
      {name:"Navy",hex:"#243059",image:"studio-navy"},
      {name:"Deep Brown",hex:"#493326",image:"studio-brown"}
    ]
  },
  {
    id:"xbox", brand:"Microsoft", category:"Controllers", name:"Xbox Wireless Controller", price:229,
    description:"A textured grip and hybrid D-pad for precise control. Pair with Xbox or switch to Bluetooth for games on your PC or phone.",
    specs:["Xbox Series X|S","Xbox One","Bluetooth"], tags:"joystick gaming gamepad pc windows wireless x box",
    variants:[
      {name:"Shock Blue",hex:"#1544bc",image:"xbox-blue",gallery:["xbox-angle"]},
      {name:"Carbon Black",hex:"#262629",image:"xbox-black"},
      {name:"Electric Volt",hex:"#d5f704",image:"xbox-volt"},
      {name:"Deep Pink",hex:"#e63379",image:"xbox-pink"}
    ]
  },
  {
    id:"ps5", brand:"Sony", category:"Consoles", name:"PlayStation®5 Slim", price:1999,
    description:"Play PS5 titles from disc or download games from the PlayStation Store. The slim console comes with a DualSense wireless controller.",
    specs:["Disc edition","1TB SSD","4K gaming"], tags:"playstation 5 ps5 ps 5 console disc disk drive white"
  },
  {
    id:"nexode", brand:"UGREEN", category:"Power banks", name:"Nexode 25,000mAh Power Bank", price:349,
    description:"Carry backup power for a laptop and phone. The digital display shows the battery level and charging output at a glance.",
    specs:["200W total","25,000mAh","USB-C"], tags:"powerbank 25000 battery travel portable charging laptop wired"
  },
  {
    id:"mouse", brand:"Logitech", category:"Accessories", name:"G305 LIGHTSPEED Mouse", price:139,
    description:"A compact wireless gaming mouse with a HERO sensor and six programmable buttons. Connect to a computer with the included USB receiver.",
    specs:["Wireless","12,000 DPI","USB receiver"], tags:"pc gaming mouse mice computer laptop",
    variants:[{name:"Black",hex:"#25252a",image:"mouse",gallery:["mouse-top"]},{name:"White",hex:"#eeeeef",image:"mouse-white"}]
  },
  {
    id:"car", brand:"Anker", category:"Chargers", name:"323 Dual-Port Car Charger", price:69,
    description:"Power a phone and a second device from your car’s accessory socket. Use USB-C for a newer device and USB-A for an older cable.",
    specs:["52.5W total","USB-C","USB-A"], tags:"charging wired car adapter auto vehicle cigarette lighter"
  },
  {
    id:"series-s", brand:"Microsoft", category:"Consoles", name:"Xbox Series S", price:1149,
    description:"A compact, all-digital Xbox for downloaded games. Includes an Xbox Wireless Controller in Robot White.",
    specs:["Digital edition","512GB SSD","Xbox"], tags:"xbox console series s x box gaming white", gallery:["series-angle"]
  },
  {
    id:"edge",brand:"Sony",category:"Controllers",name:"DualSense Edge™ Controller",price:799,
    description:"Fine-tune stick sensitivity, adjust trigger travel and swap control profiles between games. Back buttons keep extra commands within reach.",
    specs:["PS5","Wireless","Custom profiles"],tags:"playstation 5 ps 5 gaming gamepad joystick pro"
  },
  {
    id:"clipbuds",brand:"UGREEN",category:"Audio",name:"ClipBuds Pro 2 Earbuds",price:199,
    description:"Clip-on wireless earbuds with an open design for listening while staying aware of nearby voices and traffic.",
    specs:["Open-ear","Bluetooth","Charging case"],tags:"earphones wireless headset audio buds headphones"
  },
  {
    id:"wireless",brand:"UGREEN",category:"Chargers",name:"MagFlow 2-in-1 Wireless Charger",price:179,
    description:"A magnetic stand for a compatible phone with a second charging surface for your wireless earbud case. Fold flat for travel.",
    specs:["25W","Magnetic","2-in-1"],tags:"foldable iphone magsafe magnetic charging stand dock wireless pad"
  },
  {
    id:"retractable",brand:"UGREEN",category:"Accessories",name:"Nexode Retractable USB-C Cable",price:69,
    description:"Pull out the length you need, then retract the cable into a pocket-sized case. For USB-C phones, tablets and laptops.",
    specs:["USB-C to USB-C","100W","Retractable"],tags:"wire charging wired type c charger power delivery"
  },
  {
    id:"ps5-digital",brand:"Sony",category:"Consoles",name:"PlayStation®5 Digital Edition",price:1699,
    description:"The slim, disc-free PS5 for a digital game library. Download games from the PlayStation Store and play with the included DualSense controller.",
    specs:["Digital edition","Slim","4K gaming"],tags:"playstation 5 ps5 ps 5 console white"
  },
  {
    id:"magflow",brand:"UGREEN",category:"Power banks",name:"MagFlow Air Magnetic Power Bank",price:229,
    description:"Snap the battery onto the back of a compatible phone or use the built-in USB-C cable for wired charging.",
    specs:["10,000mAh","Qi2 25W","USB-C"],tags:"powerbank 10000 mah iphone magsafe wireless portable charging battery"
  },
  {
    id:"hotas",brand:"Thrustmaster",category:"Controllers",name:"T.Flight Hotas 4 Joystick",price:399,
    description:"Control pitch, roll and throttle with a flight stick and detachable throttle for compatible flight simulators.",
    specs:["PS4 & PC","USB","Detachable throttle"],tags:"joystick gamepad simulator flight stick gaming playstation"
  },
  {
    id:"wireless-car",brand:"UGREEN",category:"Chargers",name:"MagFlow Wireless Car Charger",price:159,
    description:"Mount a compatible phone for navigation and charge wirelessly as you drive. The magnetic face keeps the screen in view.",
    specs:["25W","Magnetic","Car mount"],tags:"magsafe wireless charging iphone auto vehicle holder"
  },
  {
    id:"explore",brand:"Sony",category:"Audio",name:"PULSE Explore™ Earbuds",price:739,
    description:"Wireless gaming earbuds with planar magnetic drivers. Connect to a compatible PlayStation device with PlayStation Link or pair to a phone over Bluetooth.",
    specs:["PS5","PS Link","Bluetooth"],tags:"playstation earbuds headset earphones wireless gaming portal"
  },
  {
    id:"prime160",brand:"Anker",category:"Chargers",name:"Prime 160W GaN Charger",price:369,
    description:"One compact wall charger for a laptop, tablet and phone. The display shows how power is shared across three USB-C ports.",
    specs:["160W total","3 USB-C ports","Smart display"],tags:"wall charging wired adapter fast type c laptop brick power"
  },
  {
    id:"dock",brand:"Sony",category:"Accessories",name:"DualSense™ Charging Station",price:119,
    description:"Dock two DualSense controllers together and keep the console’s USB ports free. Controllers sold separately.",
    specs:["PS5","Dual dock","2 slots"],tags:"charging station charger controllers playstation gaming cradle"
  },
  {
    id:"headset",brand:"Microsoft",category:"Audio",name:"Xbox Wireless Headset",price:399,
    description:"Listen to game audio and party chat through an over-ear Xbox headset. Use the earcup dials to balance voices and game sound.",
    specs:["Xbox","Bluetooth","Microphone"],tags:"gaming wireless headphones mic xbox series s x box"
  },
  {
    id:"nexode20",brand:"UGREEN",category:"Power banks",name:"Nexode 20,000mAh Power Bank",price:179,
    description:"A 45W portable battery with a built-in USB-C cable and a display for checking the remaining charge.",
    specs:["20,000mAh","45W","USB-C"],tags:"charging powerbank 20000 mah travel portable battery wired"
  },
  {
    id:"cable",brand:"UGREEN",category:"Accessories",name:"240W USB-C Cable",price:49,
    description:"Connect a USB-C charger to a compatible laptop, tablet or phone. Charging speed depends on your device and power adapter.",
    specs:["240W","USB-C to USB-C","PD 3.1"],tags:"charger wired charging power delivery type c cord"
  },
  {
    id:"g29",brand:"Logitech",category:"Controllers",name:"G29 Driving Force Racing Wheel",price:999,
    description:"A steering wheel and pedal set for racing simulators. Dual-motor force feedback brings road surfaces and cornering resistance to the wheel.",
    specs:["PS5 & PS4","PC","3 pedals"],tags:"simulator gaming racing driving wheel steering playstation"
  },
  {
    id:"nano30",brand:"Anker",category:"Chargers",name:"Nano 30W USB-C Charger",price:79,
    description:"A single-port wall charger for a phone or tablet. Pair with a compatible USB-C charging cable.",
    specs:["30W","USB-C","Wall plug"],tags:"wired wall charger charging adapter brick phone fast iphone type c"
  }
];
