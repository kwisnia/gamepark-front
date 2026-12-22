import { axiosClient } from "../constants";
import { GameDetails, IGDBImageSize } from "../types/game";

export const getCoverUrl = (
  cover: string,
  imageSize: IGDBImageSize,
  double: boolean
) => {
  return `https://images.igdb.com/igdb/image/upload/t_${imageSize}${
    double ? "_2x" : ""
  }/${cover}.jpg`;
};

const deterministicIndex = (key: string, length: number) => {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % length;
};

export const getRandomImage = (game: GameDetails) => {
  const key = game?.slug ?? game?.name ?? "";
  if (game?.screenshots?.length) {
    const index = deterministicIndex(key, game.screenshots.length);
    return getCoverUrl(
      game.screenshots[index].imageId,
      IGDBImageSize.FullHD,
      false
    );
  } else if (game?.artworks?.length) {
    const index = deterministicIndex(key, game.artworks.length);
    return getCoverUrl(
      game.artworks[index].imageId,
      IGDBImageSize.FullHD,
      false
    );
  }
  return "";
};

export const uploadImage = async (file: File): Promise<string> => {
  if (file.size > 1000000) {
    return Promise.reject("File is too big");
  }
  const formData = new FormData();
  formData.append("image", file);
  try {
    const response = await axiosClient.post("/image", formData);
    return response.data.url;
  } catch (error) {
    return Promise.reject(error);
  }
};
