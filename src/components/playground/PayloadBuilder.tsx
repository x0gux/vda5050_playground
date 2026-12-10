/**
 * 발행 폼 — 시나리오 프리셋 + 헤더 필드를 조합해 완전한 VDA5050 payload를 만든다.
 * 폼 값이 바뀔 때마다 상위(JSON 편집기)로 payload를 흘려보낸다.
 */

import { useEffect, useRef, useState } from 'react';
import type { TopicSection, VendorDef } from '../../types/vda';
import { buildInstantActionsPayload, buildOrderPayload, type BuilderValues } from '../../utils/payloadBuilder';
import { SelectInput, TextInput } from '../common/TextInput';

interface PayloadBuilderProps {
  vendor: VendorDef;
  section: TopicSection;
  onJson: (json: string) => void;
}

export function PayloadBuilder({ vendor, section, onJson }: PayloadBuilderProps) {
  const builder = section.builder;
  const [values, setValues] = useState<BuilderValues>(() =>
    Object.fromEntries((builder?.fields ?? []).map((field) => [field.key, field.default])),
  );
  const [presetId, setPresetId] = useState<string>(builder?.presets[0]?.id ?? '');
  const headerCounter = useRef(1 + Math.floor(Math.random() * 50));

  useEffect(() => {
    if (builder === undefined) return;
    if (section.id === 'order') {
      const preset = builder.presets.find((candidate) => candidate.id === presetId) ?? builder.presets[0];
      if (preset === undefined) return;
      headerCounter.current += 1;
      onJson(buildOrderPayload(vendor, values, preset, headerCounter.current));
      return;
    }
    if (section.id === 'instantActions') {
      onJson(buildInstantActionsPayload(vendor, values));
    }
  }, [builder, vendor, section.id, presetId, values, onJson]);

  if (builder === undefined) return null;

  const patch = (key: string, value: string) => setValues((previous) => ({ ...previous, [key]: value }));

  return (
    <div className="payload-builder">
      {builder.presets.length > 0 && (
        <SelectInput
          label="시나리오"
          value={presetId}
          options={builder.presets.map((preset) => ({ value: preset.id, label: preset.label }))}
          onChange={setPresetId}
        />
      )}
      <div className="payload-builder__grid">
        {builder.fields.map((field) =>
          field.type === 'select' ? (
            <SelectInput
              key={field.key}
              label={field.label}
              value={values[field.key] ?? field.default}
              options={(field.options ?? []).map((option) => ({ value: option, label: option }))}
              onChange={(value) => patch(field.key, value)}
            />
          ) : (
            <TextInput
              key={field.key}
              label={field.label}
              hint={field.hint}
              type={field.type === 'number' ? 'number' : 'text'}
              value={values[field.key] ?? ''}
              onChange={(event) => patch(field.key, event.target.value)}
            />
          ),
        )}
      </div>
    </div>
  );
}
