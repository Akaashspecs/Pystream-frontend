"use client";
import validationSchema from "@/components/validation";
import axios from "axios";
import { ErrorMessage, Field, Form, Formik } from "formik";
import Hls from "hls.js";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const Home = () => {
  const [settings, setSettings] = useState<any>([]);
  const [urlLink, setUrlLink] = useState("");
  const videoRef = useRef(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [email, setEmail] = useState<string>("");
  const [hlsInstance, setHlsInstance] = useState(null);
  console.log(settings);

  const router = useRouter();
  console.log(videoRef);

  useEffect(() => {
    const storedEmail = localStorage.getItem("email");
    if (storedEmail) {
      setEmail(storedEmail);
    }

    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/overlays");
        const data = await res.json(); // Convert response to JSON

        const result = data.find((item) => item.email === storedEmail);
        console.log(result);
        if (result) {
          setSettings(result);
        }
      } catch (error) {
        console.error("Error fetching overlays:", error);
      }
    };

    fetchData();
  }, []);

  const startStream = async () => {
    try {
      if (hlsInstance) {
        console.log("Stopping previous stream...");
        hlsInstance.destroy();
        setHlsInstance(null);
      }

      const video = videoRef.current;
      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
      if (urlLink.length > 0) {
        const res = await axios.post("http://localhost:8000/api/start_stream", {
          rtsp_url: urlLink,
        });

        const video = videoRef.current;
        const hlsUrl = `http://localhost:8000/hls/index.m3u8?t=${Date.now()}`;

        if (video && video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = hlsUrl;
          await video.play();
        } else if (Hls.isSupported()) {
          const hls = new Hls();
          hls.loadSource(hlsUrl);
          hls.attachMedia(video);
          setHlsInstance(hls);
        } else {
          console.error("HLS not supported in this browser");
        }
      }
    } catch (err) {
      console.error(err.response?.data?.error || err.message);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push("/");
  };

  const handleSubmit = async (values) => {
    if (settings.length === 0) {
      try {
        console.log(values);
        const formData = new FormData();
        // Append all form fields
        formData.append("text", values.text);
        formData.append("text_position_x", values.text_position_x);
        formData.append("text_position_y", values.text_position_y);
        formData.append("text_width", values.text_width);
        formData.append("text_height", values.text_height);
        formData.append("logo_position_x", values.logo_position_x);
        formData.append("logo_position_y", values.logo_position_y);
        formData.append("logo_width", values.logo_width);
        formData.append("logo_height", values.logo_height);
        formData.append("email", email);
        // ✅ Append logo only if it exists
        if (values.logo) {
          formData.append("logo", values.logo);
        }

        console.log(formData);

        const res = await axios
          .post("http://localhost:8000/api/overlays", formData, {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          })
          .then((res) => {
            setSettings(res.data);
            return res.data;
          });
      } catch {
        console.log("error occured");
      }
    }
    console.log("Form Data:", values, settings);
    if (Object.keys(settings).length > 0) {
      const formData = new FormData();

      const allKeys = new Set([
        ...Object.keys(values),
        ...Object.keys(settings),
      ]);
      for (const key of allKeys) {
        const newValue = values[key];
        const oldValue = settings[key];

        // Compare numeric fields carefully
        const isDifferent =
          typeof newValue === "number"
            ? newValue !== Number(oldValue)
            : newValue !== oldValue;

        if (isDifferent && newValue !== undefined && newValue !== null) {
          formData.append(key, newValue); // FormData handles strings
        }
      }

      // Handle logo separately (file input)
      // if (values.logo) {
      //   formData.append("logo", values.logo);
      // }

      const updatedSettings = await axios.put(
        `http://localhost:8000/api/overlays/${settings._id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (updatedSettings) {
        setSettings(updatedSettings.data);
      }
      console.log("FormData to send:", updatedSettings);
    }

    console.log("Form Data:", values);
  };

  return (
    <div className="h-screen w-screen bg-zinc-50 px-[100px] my-[100px] overflow-scroll">
      <div className="w-full flex justify-between">
        <div
          className="bg-blue-400 px-3 py-2 text-md w-min rounded-2xl text-white hover:cursor-pointer hover:bg-blue-500"
          onClick={handleLogout}
        >
          Logout
        </div>
      </div>

      <div className="flex gap-5 w-full justify-center">
        <input
          onChange={(e) => setUrlLink(e.target.value)}
          className="bg-gray-300 w-[300px] px-2 py-2 rounded-xl text-zinc-800"
          type="text"
        />
        <button
          className=" w-auto px-7 py-2 rounded-xl bg-blue-400 hover:bg-blue-500 hover:cursor-pointer"
          onClick={startStream}
        >
          Send URLd
        </button>
      </div>
      <div className="bg-gray-100 w-[500px] px-5 shadow-2xl py-5 m-auto mt-7 mb-24">
        <div className="w-full text-2xl text-center">Options</div>

        <Formik
          enableReinitialize={true}
          initialValues={{
            text: settings?.text || "",
            text_position_x: settings?.text_position_x || "",
            text_position_y: settings?.text_position_y || "",
            text_width: settings?.text_width || "",
            text_height: settings?.text_height || "",
            logo: settings?.logo || "",
            logo_position_x: settings?.logo_position_x || "",
            logo_position_y: settings?.logo_position_y || "",
            logo_width: settings?.logo_width || "",
            logo_height: settings?.logo_height || "",
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({
            resetForm,
            setFieldValue,
            isSubmitting,
            /* and other goodies */
          }) => {
            const deleteOptions = async () => {
              try {
                if (Object.keys(settings).length > 0) {
                  await axios.delete(
                    `http://localhost:8000/api/overlays/${settings._id}`
                  );
                  setSettings([]);
                  resetForm();
                  console.log(1);
                  setLogoPreview(null);
                }
              } catch (error) {
                console.error("Error deleting overlay:", error);
              }
            };
            return (
              <Form className="flex flex-col gap-5">
                <div className="bg-blue-100 rounded-xl p-2">
                  <div>Add text</div>
                  <Field
                    type="text"
                    name="text"
                    placeholder="Text..."
                    className="px-3 py-1 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400 w-full"
                  />
                  <ErrorMessage
                    name="text"
                    component="div"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
                {/* TEXT POSITION */}
                <div className="flex flex-col gap-2 bg-blue-100 rounded-xl p-2">
                  <div className="flex gap-4">
                    <div>
                      <div className="text-xs">Text Position X</div>
                      <Field
                        type="number"
                        name="text_position_x"
                        placeholder="X Position"
                        className="px-3 py-1 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400 w-full"
                      />
                      <ErrorMessage
                        name="text_position_x"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>

                    <div>
                      <div className="text-xs"> Text Position Y</div>
                      <Field
                        type="number"
                        name="text_position_y"
                        placeholder="Y Position"
                        className="px-3 py-1 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400 w-full"
                      />
                      <ErrorMessage
                        name="text_position_y"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex  flex-col gap-2 bg-blue-100 rounded-xl p-2">
                  <div className="flex gap-4">
                    <div className="">
                      <div className="text-xs">Text-Width (in pixel)</div>
                      <Field
                        type="number"
                        name="text_width"
                        placeholder="Width"
                        className="px-3 py-1 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400 w-full"
                      />
                      <ErrorMessage
                        name="text_width"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>

                    <div>
                      <div className="text-xs">Text-Height (in pixel)</div>
                      <Field
                        type="number"
                        name="text_height"
                        placeholder="Height"
                        className="px-3 py-1 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400 w-full"
                      />
                      <ErrorMessage
                        name="text_height"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>
                  </div>
                </div>
                {/* Logo Upload */}
                <div className="flex flex-col gap-2 bg-blue-100 rounded-xl p-2">
                  <label>Add Logo</label>
                  <input
                    type="file"
                    name="logo"
                    accept="image/*"
                    onChange={(event) => {
                      console.log(event.target.files);
                      const file = event.target.files?.[0];
                      if (file) {
                        setFieldValue("logo", file); // ✅ stores in Formik
                        setLogoPreview(URL.createObjectURL(file)); // ✅ local preview
                      }
                    }}
                    className="px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-400 hover:cursor-pointer"
                  />

                  <img
                    src={
                      logoPreview
                        ? logoPreview
                        : settings?.logo &&
                          `data:image/png;base64,${settings.logo}`
                    }
                    alt="Logo "
                    className="w-20 h-20 object-contain mt-2"
                  />

                  <ErrorMessage
                    name="logo"
                    component="div"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>

                {/* Logo Position */}
                <div className="flex gap-4 bg-blue-100 rounded-xl p-2">
                  <div className="flex flex-col w-full">
                    <label className="text-xs">Logo X</label>
                    <Field
                      type="number"
                      name="logo_position_x"
                      placeholder="X"
                      className="px-3 py-1 border rounded-lg"
                    />
                    <ErrorMessage
                      name="logo_position_x"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>
                  <div className="flex flex-col w-full">
                    <label className="text-xs">Logo Y</label>
                    <Field
                      type="number"
                      name="logo_position_y"
                      placeholder="Y"
                      className="px-3 py-1 border rounded-lg"
                    />
                    <ErrorMessage
                      name="logo_position_y"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>
                </div>

                {/* Logo Size */}
                <div className="flex gap-4 bg-blue-100 rounded-xl p-2">
                  <div className="flex flex-col w-full">
                    <label className="text-xs">Logo Width</label>
                    <Field
                      type="number"
                      name="logo_width"
                      placeholder="Width"
                      className="px-3 py-1 border rounded-lg"
                    />
                    <ErrorMessage
                      name="logo_width"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>
                  <div className="flex flex-col w-full">
                    <label className="text-xs">Logo Height</label>
                    <Field
                      type="number"
                      name="logo_height"
                      placeholder="Height"
                      className="px-3 py-1 border rounded-lg"
                    />
                    <ErrorMessage
                      name="logo_height"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>
                </div>
                {Object.keys(settings).length !== 0 && (
                  <button
                    type="button"
                    onClick={deleteOptions}
                    className={` px-3 py-2 text-md w-auto rounded-lg text-white hover:cursor-pointer hover:bg-red-500 disabled:bg-red-100  ${
                      Object.keys(settings).length === 0
                        ? "bg-red-200 cursor-not-allowed"
                        : "bg-red-400 hover:bg-red-500 cursor-pointer"
                    }`}
                  >
                    Delete Options
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
                >
                  {isSubmitting
                    ? "Submitting..."
                    : Object.keys(settings).length > 0
                    ? "Add Overlay"
                    : "Create Overlay"}
                </button>
              </Form>
            );
          }}
        </Formik>
      </div>
      {urlLink.length === 0 && (
        <div className="text-xl text-red-500">
          *Currenlty, no video is showing. Please put your url.
        </div>
      )}
      {videoRef && (
        <div className="w-full h-[700px] bg-black relative">
          {settings?.text && (
            <div
              className={`absolute z-50 bg-white p-2 rounded-sm  `}
              style={{
                height: `${settings.text_height}px`,
                width: `${settings.text_width}px`,
                top: `${settings.text_position_y}px`,
                left: `${settings.text_position_x}px`,
              }}
            >
              {settings.text}
            </div>
          )}
          {settings?.logo && (
            <img
              className={`absolute z-50 bg-white  `}
              src={`data:image/png;base64,${settings.logo}`}
              alt="Logo"
              style={{
                height: `${settings.logo_height}px`,
                width: `${settings.logo_width}px`,
                top: `${settings.logo_position_y}px`,
                left: `${settings.logo_position_x}px`,
              }}
            />
          )}

          <video autoPlay ref={videoRef} controls className="w-full h-full" />
        </div>
      )}
    </div>
  );
};

export default Home;
