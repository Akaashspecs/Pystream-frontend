import * as Yup from "yup";

const validationSchema = Yup.object().shape({
  text: Yup.string().max(200, "Text is too long"),
  text_position_x: Yup.number()
    .typeError("X position must be a number")
    .required("X position is required")
    .min(0, "Must be at least 0"),
  text_position_y: Yup.number()
    .typeError("Y position must be a number")
    .required("Y position is required")
    .min(0, "Must be at least 0"),
  text_width: Yup.number()
    .typeError("Width must be a number")
    .required("Width is required")
    .min(1, "Must be at least 1"),
  text_height: Yup.number()
    .typeError("Height must be a number")
    .required("Height is required")
    .min(1, "Must be at least 1"),

  logo: Yup.mixed().required("Logo file is required"),
  logo_position_x: Yup.number()
    .typeError("X position must be a number")
    .required("X position is required"),
  logo_position_y: Yup.number()
    .typeError("Y position must be a number")
    .required("Y position is required"),
  logo_width: Yup.number()
    .typeError("Width must be a number")
    .required("Width is required")
    .min(1, "Must be at least 1")
    .max(70, "Not more than 70"),
  logo_height: Yup.number()
    .typeError("Height must be a number")
    .required("Height is required")
    .min(1, "Must be at least 1")
    .max(70, "Not more than 70"),
});
export default validationSchema;
