import React, { useEffect, useState } from "react";
import rawData from "../data/dvhcvn.json";

interface AddressSelectorProps {
  onChange: (addressString: string) => void;
}

const AddressSelector: React.FC<AddressSelectorProps> = ({ onChange }) => {
  const data = rawData.data || [];

  const [provinceId, setProvinceId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [wardId, setWardId] = useState("");

  // Lấy danh sách tỉnh/thành (id và tên)
  const provinces = data.map((item) => ({ id: item.level1_id, name: item.name }));

  // Tỉnh được chọn
  const currentProvince = data.find((item) => item.level1_id === provinceId);

  // Danh sách quận/huyện thuộc tỉnh đã chọn
  const districts = currentProvince?.level2s?.map((d) => ({ id: d.level2_id, name: d.name })) || [];

  // Quận/huyện được chọn
  const currentDistrict = currentProvince?.level2s?.find((d) => d.level2_id === districtId);

  // Danh sách phường/xã thuộc quận/huyện đã chọn
  const wards = currentDistrict?.level3s?.map((w) => ({ id: w.level3_id, name: w.name })) || [];

  // Tên hiển thị tương ứng với id được chọn
  const provinceName = currentProvince?.name || "";
  const districtName = currentDistrict?.name || "";
  const wardName = wards.find((w) => w.id === wardId)?.name || "";

  useEffect(() => {
    if (provinceId && districtId && wardId) {
      onChange(`${wardName}, ${districtName}, ${provinceName}`);
    } else {
      onChange(""); // hoặc truyền giá trị rỗng nếu chưa đủ chọn
    }
  }, [provinceId, districtId, wardId, wardName, districtName, provinceName, onChange]);


  return (
    <div className="grid gap-2">
      {/* Province selector */}
      <select
        className="px-4 py-2 border rounded"
        value={provinceId}
        onChange={(e) => {
          setProvinceId(e.target.value);
          setDistrictId("");
          setWardId("");
        }}
      >
        <option value="">Chọn Tỉnh/Thành phố</option>
        {provinces.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      {/* District selector */}
      <select
        className="px-4 py-2 border rounded"
        value={districtId}
        onChange={(e) => {
          setDistrictId(e.target.value);
          setWardId("");
        }}
        disabled={!provinceId}
      >
        <option value="">Chọn Quận/Huyện</option>
        {districts.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>

      {/* Ward selector */}
      <select
        className="px-4 py-2 border rounded"
        value={wardId}
        onChange={(e) => setWardId(e.target.value)}
        disabled={!districtId}
      >
        <option value="">Chọn Phường/Xã</option>
        {wards.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default AddressSelector;
