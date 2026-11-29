// Dữ liệu chuẩn 36 nguyên tố đầu tiên (Z = 1 đến 36, Chu kỳ 1 đến 4)
// Kèm nguồn gốc tổng hợp hạt nhân vũ trụ và sắc phổ đặc trưng
window.ELEMENTS_36 = [
  {
    z: 1, symbol: "H", nameVi: "Hiđro", nameEn: "Hydrogen",
    period: 1, group: 1, cat: "nonmetal", catLabel: "Phi kim",
    origin: "Tổng hợp Big Bang (~13,8 tỷ năm trước)", spectral: "#f43f5e",
    clue: "Nguyên tố nhẹ nhất vũ trụ, nhiên liệu nhiệt hạch của mọi ngôi sao.",
    reaction: "Kết hợp với oxi tạo thành nước tinh khiết.",
    tip: "Z = 1, đứng đầu bảng tuần hoàn — chữ cái đầu của Hydrogen."
  },
  {
    z: 2, symbol: "He", nameVi: "Heli", nameEn: "Helium",
    period: 1, group: 18, cat: "noble", catLabel: "Khí hiếm",
    origin: "Tổng hợp Big Bang & phản ứng nhiệt hạch lõi sao", spectral: "#fbbf24",
    clue: "Sản phẩm đầu tiên của phản ứng tổng hợp hạt nhân trong Mặt Trời; khí trơ cực nhẹ.",
    reaction: "Lớp vỏ 2 electron bão hòa, hoàn toàn trơ về mặt hóa học.",
    tip: "He = Helium (từ Helios — thần Mặt Trời trong tiếng Hy Lạp, được phát hiện trên Mặt Trời trước khi tìm thấy trên Trái Đất)."
  },
  {
    z: 3, symbol: "Li", nameVi: "Liti", nameEn: "Lithium",
    period: 2, group: 1, cat: "alkali", catLabel: "Kim loại kiềm",
    origin: "Tổng hợp Big Bang & sao lùn mới (Nova)", spectral: "#fb7185",
    clue: "Kim loại nhẹ nhất, nổi trên nước, cốt lõi của pin lưu trữ năng lượng.",
    reaction: "Phản ứng với nước giải phóng khí hiđro và tạo dung dịch kiềm.",
    tip: "Chu kỳ 2 bắt đầu bằng Lithium (Li, Z = 3)."
  },
  {
    z: 4, symbol: "Be", nameVi: "Beri", nameEn: "Beryllium",
    period: 2, group: 2, cat: "alkaline", catLabel: "Kim loại kiềm thổ",
    origin: "Phân mảnh tia vũ trụ trong môi trường liên sao", spectral: "#34d399",
    clue: "Kim loại nhẹ, cứng, trong suốt với tia X — dùng làm gương kính viễn vọng không gian James Webb.",
    reaction: "Là nguyên tố đầu tiên của nhóm IIA (kim loại kiềm thổ).",
    tip: "Be = Beryllium (Z = 4), đứng ngay sau Li."
  },
  {
    z: 5, symbol: "B", nameVi: "Bo", nameEn: "Boron",
    period: 2, group: 13, cat: "metalloid", catLabel: "Á kim",
    origin: "Phân mảnh tia vũ trụ", spectral: "#4ade80",
    clue: "Á kim cứng dùng sản xuất thủy tinh chịu nhiệt (borosilicate) và thanh điều khiển lò phản ứng.",
    reaction: "Nguyên tố đầu tiên của nhóm IIIA (cột 13).",
    tip: "Ký hiệu chỉ gồm một chữ cái: B (Boron, Z = 5), dễ nhầm với Br (Brom)."
  },
  {
    z: 6, symbol: "C", nameVi: "Cacbon", nameEn: "Carbon",
    period: 2, group: 14, cat: "nonmetal", catLabel: "Phi kim",
    origin: "Quá trình tam alpha trong sao khổng lồ đỏ", spectral: "#38bdf8",
    clue: "Nền tảng của sự sống hữu cơ; tạo nên cả than chì mềm lẫn bụi kim cương liên sao.",
    reaction: "Cháy trong oxi tạo khí cacbonic; có 4 electron hóa trị linh hoạt.",
    tip: "Z = 6 là Carbon (C), tâm điểm của hóa học hữu cơ."
  },
  {
    z: 7, symbol: "N", nameVi: "Nitơ", nameEn: "Nitrogen",
    period: 2, group: 15, cat: "nonmetal", catLabel: "Phi kim",
    origin: "Chu trình CNO trong các ngôi sao khối lượng lớn", spectral: "#818cf8",
    clue: "Chiếm ~78% khí quyển Trái Đất và tạo khí quyển dày đặc trên mặt trăng Titan.",
    reaction: "Tổng hợp với hiđro (quy trình Haber) tạo amoniac làm phân đạm.",
    tip: "N = Nitrogen (Z = 7), đứng giữa Carbon (6) và Oxygen (8)."
  },
  {
    z: 8, symbol: "O", nameVi: "Oxi", nameEn: "Oxygen",
    period: 2, group: 16, cat: "nonmetal", catLabel: "Phi kim",
    origin: "Tổng hợp hạt nhân trong sao khối lượng lớn", spectral: "#22d3ee",
    clue: "Nguyên tố phổ biến thứ 3 vũ trụ, duy trì hô hấp và tạo quang phổ xanh lục của tinh vân.",
    reaction: "Kết hợp mạnh với hầu hết nguyên tố tạo các oxit.",
    tip: "O = Oxygen (Z = 8), phân tử 2 nguyên tử quen thuộc trong không khí."
  },
  {
    z: 9, symbol: "F", nameVi: "Flo", nameEn: "Fluorine",
    period: 2, group: 17, cat: "halogen", catLabel: "Halogen",
    origin: "Sao AGB & vụ nổ siêu tân tinh", spectral: "#f472b6",
    clue: "Phi kim hoạt động mạnh nhất (độ âm điện cao nhất), dùng bổ sung vào kem đánh răng.",
    reaction: "Oxi hóa được cả nước ở điều kiện thường.",
    tip: "F = Fluorine (Z = 9), chỉ một chữ cái F (tránh nhầm với Fe là Sắt)."
  },
  {
    z: 10, symbol: "Ne", nameVi: "Neon", nameEn: "Neon",
    period: 2, group: 18, cat: "noble", catLabel: "Khí hiếm",
    origin: "Lõi sao khối lượng lớn trước khi sụp đổ", spectral: "#fb923c",
    clue: "Khí hiếm phát ánh sáng đỏ cam rực rỡ khi phóng điện.",
    reaction: "Khép lại Chu kỳ 2 với cấu hình 8 electron lớp ngoài cùng.",
    tip: "Ne = Neon (Z = 10), kết thúc chu kỳ 2."
  },
  {
    z: 11, symbol: "Na", nameVi: "Natri", nameEn: "Sodium",
    period: 3, group: 1, cat: "alkali", catLabel: "Kim loại kiềm",
    origin: "Đốt cháy Carbon trong sao nặng & siêu tân tinh", spectral: "#facc15",
    clue: "Kim loại mềm cắt được bằng dao; tạo vạch phổ D màu vàng rực trong ánh sáng sao.",
    reaction: "Kết hợp với clo tạo muối ăn; phản ứng mạnh và nổi trên nước.",
    tip: "Ký hiệu Na lấy từ tiếng Latin 'Natrium' (tên tiếng Anh là Sodium)."
  },
  {
    z: 12, symbol: "Mg", nameVi: "Magiê", nameEn: "Magnesium",
    period: 3, group: 2, cat: "alkaline", catLabel: "Kim loại kiềm thổ",
    origin: "Sao khối lượng lớn & siêu tân tinh lõi sụp đổ", spectral: "#e2e8f0",
    clue: "Kim loại nhẹ cháy với ngọn lửa trắng chói, nằm ở trung tâm phân tử diệp lục.",
    reaction: "Cháy sáng trong không khí tạo bột oxit màu trắng.",
    tip: "Mg = Magnesium (Z = 12), tránh nhầm với Mn (Mangan, Z = 25)."
  },
  {
    z: 13, symbol: "Al", nameVi: "Nhôm", nameEn: "Aluminium",
    period: 3, group: 13, cat: "post-transition", catLabel: "Kim loại sau chuyển tiếp",
    origin: "Siêu tân tinh & gió sao khối lượng lớn", spectral: "#94a3b8",
    clue: "Kim loại phổ biến nhất vỏ Trái Đất; đồng vị Al-26 đánh dấu các vùng sinh sao mới.",
    reaction: "Có màng oxit bảo vệ bền vững; vừa tan trong axit vừa tan trong kiềm.",
    tip: "Al = Aluminium (Z = 13), đứng ở cột 13 chu kỳ 3."
  },
  {
    z: 14, symbol: "Si", nameVi: "Silic", nameEn: "Silicon",
    period: 3, group: 14, cat: "metalloid", catLabel: "Á kim",
    origin: "Đốt cháy Oxi trong sao khối lượng lớn", spectral: "#60a5fa",
    clue: "Xương sống của khoáng vật đá hành tinh đất đá và chip bán dẫn.",
    reaction: "Nguyên tố phổ biến thứ 2 trong vỏ Trái Đất sau oxi.",
    tip: "Si = Silicon (Z = 14), tránh nhầm với S (Sulfur, Z = 16)."
  },
  {
    z: 15, symbol: "P", nameVi: "Photpho", nameEn: "Phosphorus",
    period: 3, group: 15, cat: "nonmetal", catLabel: "Phi kim",
    origin: "Vụ nổ siêu tân tinh lõi sụp đổ", spectral: "#fb923c",
    clue: "Có mặt trong ADN, ATP và đầu que diêm (dạng thù hình đỏ).",
    reaction: "Dạng thù hình trắng tự bốc cháy trong không khí ở khoảng 30°C.",
    tip: "P = Phosphorus (Z = 15), chỉ gồm chữ P."
  },
  {
    z: 16, symbol: "S", nameVi: "Lưu huỳnh", nameEn: "Sulfur",
    period: 3, group: 16, cat: "nonmetal", catLabel: "Phi kim",
    origin: "Đốt cháy Oxi & siêu tân tinh", spectral: "#eab308",
    clue: "Chất rắn màu vàng chanh, phủ khắp bề mặt núi lửa vệ tinh Io của Sao Mộc.",
    reaction: "Cháy trong oxi với ngọn lửa xanh lam tạo khí mùi hắc.",
    tip: "S = Sulfur (Z = 16), đứng ngay dưới Oxi."
  },
  {
    z: 17, symbol: "Cl", nameVi: "Clo", nameEn: "Chlorine",
    period: 3, group: 17, cat: "halogen", catLabel: "Halogen",
    origin: "Siêu tân tinh & tổng hợp hạt nhân bùng nổ", spectral: "#a3e635",
    clue: "Khí màu vàng lục mùi xốc, dùng khử trùng nước sinh hoạt và sản xuất nhựa PVC.",
    reaction: "Kết hợp với kim loại kiềm natri tạo thành muối ăn.",
    tip: "Cl = Chlorine (Z = 17), tránh nhầm với C (Z = 6) hay Ca (Z = 20)."
  },
  {
    z: 18, symbol: "Ar", nameVi: "Argon", nameEn: "Argon",
    period: 3, group: 18, cat: "noble", catLabel: "Khí hiếm",
    origin: "Siêu tân tinh (họ nguyên tố alpha)", spectral: "#c084fc",
    clue: "Khí hiếm dồi dào nhất trong khí quyển (~0,93%), phát ánh sáng tím khi kích thích.",
    reaction: "Khép lại Chu kỳ 3 với tính trơ hóa học hoàn toàn.",
    tip: "Ar = Argon (Z = 18), tránh nhầm với As (Asen, Z = 33)."
  },
  {
    z: 19, symbol: "K", nameVi: "Kali", nameEn: "Potassium",
    period: 4, group: 1, cat: "alkali", catLabel: "Kim loại kiềm",
    origin: "Vụ nổ siêu tân tinh lõi sụp đổ", spectral: "#d946ef",
    clue: "Kim loại kiềm cháy với ngọn lửa màu tím hoa cà; đồng vị K-40 dùng định tuổi đá hành tinh.",
    reaction: "Phản ứng mãnh liệt với nước mạnh hơn natri, tạo dung dịch kiềm mạnh.",
    tip: "K lấy từ tiếng Latin 'Kalium' (tên tiếng Anh là Potassium) — Z = 19."
  },
  {
    z: 20, symbol: "Ca", nameVi: "Canxi", nameEn: "Calcium",
    period: 4, group: 2, cat: "alkaline", catLabel: "Kim loại kiềm thổ",
    origin: "Siêu tân tinh (giàu Ca) & đốt cháy Silic", spectral: "#f97316",
    clue: "Thành phần thiết yếu của xương, răng, đá vôi và thiên thạch đá.",
    reaction: "Oxit của nó (vôi sống) tác dụng với nước tỏa nhiệt mạnh tạo vôi tôi.",
    tip: "Ca = Calcium (Z = 20), mở đầu Chu kỳ 4."
  },
  {
    z: 21, symbol: "Sc", nameVi: "Scandi", nameEn: "Scandium",
    period: 4, group: 3, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Siêu tân tinh lõi sụp đổ", spectral: "#38bdf8",
    clue: "Kim loại chuyển tiếp đầu tiên (Z = 21), hợp kim với nhôm siêu nhẹ cho kỹ thuật hàng không.",
    reaction: "Mở đầu khối nguyên tố d (chu kỳ 4, cột 3 đến 12).",
    tip: "Nhớ dãy chuyển tiếp đầu: Sc - Ti - V - Cr - Mn - Fe - Co - Ni - Cu - Zn."
  },
  {
    z: 22, symbol: "Ti", nameVi: "Titan", nameEn: "Titanium",
    period: 4, group: 4, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Siêu tân tinh (vụ nổ sao lùn trắng & sao nặng)", spectral: "#7dd3fc",
    clue: "Siêu bền, nhẹ, chống ăn mòn — dùng làm thân tàu vũ trụ và tạo vạch phổ sao lùn lạnh.",
    reaction: "Đioxit của nó tạo màu trắng tinh khiết cho sơn và kem chống nắng.",
    tip: "Ti = Titanium (Z = 22), đứng ngay sau Scandi."
  },
  {
    z: 23, symbol: "V", nameVi: "Vanadi", nameEn: "Vanadium",
    period: 4, group: 5, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Siêu tân tinh loại Ia & lõi sụp đổ", spectral: "#2dd4bf",
    clue: "Phụ gia luyện thép lò xo siêu chịu lực; dung dịch ion có đủ sắc tím, lục, lam, vàng.",
    reaction: "Oxit hóa trị +5 là xúc tác quan trọng trong sản xuất axit sunfuric.",
    tip: "V = Vanadium (Z = 23), ký hiệu chỉ 1 chữ V."
  },
  {
    z: 24, symbol: "Cr", nameVi: "Crom", nameEn: "Chromium",
    period: 4, group: 6, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Siêu tân tinh loại Ia (đỉnh sắt)", spectral: "#ef4444",
    clue: "Kim loại cứng nhất, lớp mạ sáng bóng chống gỉ và tạo màu đỏ cho đá ruby.",
    reaction: "Thành phần cốt lõi giúp thép không gỉ (Inox) chống ăn mòn.",
    tip: "Cr = Chromium (Z = 24), cấu hình đặc biệt lớp ngoài 3d⁵ 4s¹."
  },
  {
    z: 25, symbol: "Mn", nameVi: "Mangan", nameEn: "Manganese",
    period: 4, group: 7, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Vụ nổ sao lùn trắng (Siêu tân tinh Ia)", spectral: "#a855f7",
    clue: "Giúp luyện thép cứng; hợp chất thuốc tím nổi tiếng có màu tím đậm.",
    reaction: "Có nhiều số oxi hóa trải rộng từ +2 đến +7.",
    tip: "Mn = Manganese (Z = 25), đừng nhầm Mg (Magiê, Z = 12)."
  },
  {
    z: 26, symbol: "Fe", nameVi: "Sắt", nameEn: "Iron",
    period: 4, group: 8, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Giới hạn nhiệt hạch lõi sao & Siêu tân tinh", spectral: "#f59e0b",
    clue: "Điểm dừng của phản ứng nhiệt hạch sao; chiếm phần lớn lõi Trái Đất và thiên thạch kim loại.",
    reaction: "Dễ bị gỉ nâu đỏ trong không khí ẩm; có tính sắt từ mạnh.",
    tip: "Fe lấy từ tiếng Latin 'Ferrum' (tên tiếng Anh là Iron) — Z = 26."
  },
  {
    z: 27, symbol: "Co", nameVi: "Coban", nameEn: "Cobalt",
    period: 4, group: 9, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Siêu tân tinh (phân rã phóng xạ Ni → Co → Fe)", spectral: "#3b82f6",
    clue: "Tạo sắc xanh lam đặc trưng cho gốm sứ và cực âm pin lithium-ion.",
    reaction: "Cùng với sắt và niken tạo thành bộ ba kim loại sắt từ.",
    tip: "Co = Cobalt (Z = 27), viết hoa C thường o (khác với khí CO)."
  },
  {
    z: 28, symbol: "Ni", nameVi: "Niken", nameEn: "Nickel",
    period: 4, group: 10, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Siêu tân tinh loại Ia & lõi sụp đổ", spectral: "#10b981",
    clue: "Kim loại trắng bạc chống ăn mòn; hợp kim sắt–niken tạo nên thiên thạch lõi hành tinh.",
    reaction: "Xúc tác quen thuộc cho phản ứng cộng hiđro (hiđro hóa).",
    tip: "Ni = Nickel (Z = 28), nằm ngay trước Đồng (Cu)."
  },
  {
    z: 29, symbol: "Cu", nameVi: "Đồng", nameEn: "Copper",
    period: 4, group: 11, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Siêu tân tinh & quá trình bắt neutron chậm (s-process)", spectral: "#f97316",
    clue: "Kim loại màu đỏ cam dẫn điện, dẫn nhiệt hàng đầu, cháy cho ngọn lửa xanh lục.",
    reaction: "Muối sunfat khan màu trắng, khi ngậm nước có màu xanh lam đặc trưng.",
    tip: "Cu lấy từ tiếng Latin 'Cuprum' (tên tiếng Anh là Copper) — Z = 29."
  },
  {
    z: 30, symbol: "Zn", nameVi: "Kẽm", nameEn: "Zinc",
    period: 4, group: 12, cat: "transition", catLabel: "Kim loại chuyển tiếp",
    origin: "Siêu tân tinh & sao khối lượng lớn", spectral: "#06b6d4",
    clue: "Lớp mạ chống gỉ cho tôn sắt và thành phần hợp kim đồng thau.",
    reaction: "Khép lại dãy kim loại chuyển tiếp đầu tiên (Z = 30).",
    tip: "Zn = Zinc (Z = 30), kết thúc dãy 3d."
  },
  {
    z: 31, symbol: "Ga", nameVi: "Gali", nameEn: "Gallium",
    period: 4, group: 13, cat: "post-transition", catLabel: "Kim loại sau chuyển tiếp",
    origin: "Quá trình s-process trong sao AGB & siêu tân tinh", spectral: "#6366f1",
    clue: "Kim loại có nhiệt độ nóng chảy cực thấp (~29,8°C), tan chảy ngay trên lòng bàn tay!",
    reaction: "Dùng chế tạo chip bán dẫn tốc độ cao và máy dò neutrino Mặt Trời.",
    tip: "Ga = Gallium (Z = 31), đứng ngay dưới Nhôm (Al)."
  },
  {
    z: 32, symbol: "Ge", nameVi: "Gecmani", nameEn: "Germanium",
    period: 4, group: 14, cat: "metalloid", catLabel: "Á kim",
    origin: "Bắt neutron trong sao già & siêu tân tinh", spectral: "#84cc16",
    clue: "Á kim bán dẫn quan trọng trong sợi quang học và thấu kính hồng ngoại kính thiên văn.",
    reaction: "Được Mendeleev dự đoán trước với tên gọi 'eka-silicon'.",
    tip: "Ge = Germanium (Z = 32), đứng ngay dưới Silic (Si)."
  },
  {
    z: 33, symbol: "As", nameVi: "Asen", nameEn: "Arsenic",
    period: 4, group: 15, cat: "metalloid", catLabel: "Á kim",
    origin: "Siêu tân tinh & quá trình s-process", spectral: "#eab308",
    clue: "Nổi tiếng với độc tính của thạch tín, đồng thời dùng pha tạp vật liệu bán dẫn.",
    reaction: "Nằm ở nhóm VA (cột 15), ngay dưới Photpho.",
    tip: "As = Arsenic (Z = 33), đừng nhầm với Ar (Argon, Z = 18)."
  },
  {
    z: 34, symbol: "Se", nameVi: "Selen", nameEn: "Selenium",
    period: 4, group: 16, cat: "nonmetal", catLabel: "Phi kim",
    origin: "Siêu tân tinh & s-process trong sao khổng lồ", spectral: "#ec4899",
    clue: "Độ dẫn điện tăng mạnh khi chiếu sáng, dùng trong tế bào quang điện.",
    reaction: "Nằm dưới Lưu huỳnh (S) ở nhóm VIA.",
    tip: "Se = Selenium (Z = 34), đặt tên theo Selene (nữ thần Mặt Trăng)."
  },
  {
    z: 35, symbol: "Br", nameVi: "Brom", nameEn: "Bromine",
    period: 4, group: 17, cat: "halogen", catLabel: "Halogen",
    origin: "Quá trình bắt neutron trong sao & sáp nhập sao neutron", spectral: "#f43f5e",
    clue: "Phi kim duy nhất ở thể lỏng ở nhiệt độ phòng, có màu nâu đỏ và mùi hắc.",
    reaction: "Dung dịch nước màu nâu đỏ dùng nhận biết liên kết bội (làm mất màu).",
    tip: "Br = Bromine (Z = 35), chỉ đứng trước đích cuối Krypton một bước!"
  },
  {
    z: 36, symbol: "Kr", nameVi: "Krypton", nameEn: "Krypton",
    period: 4, group: 18, cat: "noble", catLabel: "Khí hiếm",
    origin: "Sao AGB (s-process) & tàn tích siêu tân tinh", spectral: "#a78bfa",
    clue: "Vạch đích số 36! Khí hiếm dùng trong động cơ đẩy ion tàu vũ trụ và laser.",
    reaction: "Khép lại Chu kỳ 4 hoàn hảo với lớp vỏ bão hòa 36 electron.",
    tip: "Kr = Krypton (Z = 36) — vạch đích của thử thách 180 giây!"
  }
];
