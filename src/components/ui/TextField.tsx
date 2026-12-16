// The shared text field in the redesign's look (025, 046, 061): a 72pt box
// with the label inside above the value, an optional icon, the password eye,
// and the helper or error under the box. Props are unchanged from before the
// redesign; `tone` and `valid` no longer change the look.
import type { IconComponent } from "@/components/icons";
import { forwardRef } from "react";
import type { TextInput, TextInputProps } from "react-native";
import { Field } from "@/components/design/primitives";

type Props = Omit<TextInputProps, "style"> & {
  label?: string;
  helper?: string;
  error?: string | null;
  /** Fixed text before the input, e.g. "+234". */
  prefix?: string;
  /** Adds the Show / Hide toggle. */
  password?: boolean;
  tone?: "default" | "lime" | "premium";
  icon?: IconComponent;
  valid?: boolean;
};

export const TextField = forwardRef<TextInput, Props>(function TextField(
  { label, helper, error, prefix, password = false, tone: _tone, icon, valid: _valid, multiline, ...inputProps },
  ref,
) {
  return (
    <Field
      ref={ref}
      label={label}
      helper={helper}
      error={error}
      prefix={prefix}
      password={password}
      icon={icon}
      multiline={multiline}
      textAlignVertical={multiline ? "top" : undefined}
      {...inputProps}
    />
  );
});
